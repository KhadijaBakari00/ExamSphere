<?php

function examsphere_profile_picture_url(?string $path): ?string
{
    if ($path === null || $path === '') {
        return null;
    }
    return 'http://localhost/ExamSphere/backend/' . ltrim($path, '/');
}

/**
 * @return array{table:string,id_col:string}|null
 */
function examsphere_profile_role_meta(string $role): ?array
{
    return match ($role) {
        'student' => ['table' => 'students', 'id_col' => 'student_id'],
        'teacher' => ['table' => 'teachers', 'id_col' => 'teacher_id'],
        'admin'   => ['table' => 'admins',   'id_col' => 'admin_id'],
        default   => null,
    };
}

/**
 * @return array{ok:bool,message:string,path:string,ext:string}
 */
function examsphere_decode_profile_image(string $imageData): array
{
    if (!preg_match('#^data:image/(jpeg|jpg|png|webp);base64,#i', $imageData, $m)) {
        return ['ok' => false, 'message' => 'Use a JPEG, PNG, or WebP image.', 'path' => '', 'ext' => ''];
    }

    $ext = strtolower($m[1]) === 'jpg' ? 'jpeg' : strtolower($m[1]);
    $raw = preg_replace('#^data:image/[^;]+;base64,#i', '', $imageData);
    $raw = str_replace(' ', '+', $raw);
    $decoded = base64_decode($raw, true);

    if ($decoded === false || strlen($decoded) < 32) {
        return ['ok' => false, 'message' => 'Invalid image data.', 'path' => '', 'ext' => ''];
    }

    if (strlen($decoded) > 2 * 1024 * 1024) {
        return ['ok' => false, 'message' => 'Image must be 2 MB or smaller.', 'path' => '', 'ext' => ''];
    }

    return ['ok' => true, 'message' => '', 'path' => $decoded, 'ext' => $ext === 'jpeg' ? 'jpg' : $ext];
}

/**
 * @return array{ok:bool,message:string,db_path:string,url:string}
 */
function examsphere_save_profile_picture(mysqli $conn, string $role, int $userId, string $imageData): array
{
    $meta = examsphere_profile_role_meta($role);
    if ($meta === null || $userId <= 0) {
        return ['ok' => false, 'message' => 'Invalid role or user id.', 'db_path' => '', 'url' => ''];
    }

    $decoded = examsphere_decode_profile_image($imageData);
    if (!$decoded['ok']) {
        return ['ok' => false, 'message' => $decoded['message'], 'db_path' => '', 'url' => ''];
    }

    $table  = $meta['table'];
    $idCol  = $meta['id_col'];
    $stmt   = $conn->prepare("SELECT profile_picture_path FROM $table WHERE $idCol = ?");
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $res  = $stmt->get_result();
    $row  = $res ? $res->fetch_assoc() : null;
    $stmt->close();

    if (!$row) {
        return ['ok' => false, 'message' => 'User not found.', 'db_path' => '', 'url' => ''];
    }

    $uploadDir = __DIR__ . '/../uploads/avatars/' . $role . '/';
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
        return ['ok' => false, 'message' => 'Could not create upload folder.', 'db_path' => '', 'url' => ''];
    }

    $filename = $userId . '.' . $decoded['ext'];
    $fullPath = $uploadDir . $filename;
    $dbPath   = 'uploads/avatars/' . $role . '/' . $filename;

    if (file_put_contents($fullPath, $decoded['path']) === false) {
        return ['ok' => false, 'message' => 'Failed to save image file.', 'db_path' => '', 'url' => ''];
    }

    $upd = $conn->prepare("UPDATE $table SET profile_picture_path = ? WHERE $idCol = ?");
    $upd->bind_param('si', $dbPath, $userId);
    if (!$upd->execute()) {
        @unlink($fullPath);
        $upd->close();
        return ['ok' => false, 'message' => 'Database update failed.', 'db_path' => '', 'url' => ''];
    }
    $upd->close();

    $old = $row['profile_picture_path'] ?? '';
    if ($old && $old !== $dbPath) {
        $oldFile = __DIR__ . '/../' . ltrim($old, '/');
        if (is_file($oldFile)) {
            @unlink($oldFile);
        }
    }

    return [
        'ok'      => true,
        'message' => 'Profile picture updated.',
        'db_path' => $dbPath,
        'url'     => examsphere_profile_picture_url($dbPath),
    ];
}

/**
 * @return array{ok:bool,message:string}
 */
function examsphere_delete_profile_picture(mysqli $conn, string $role, int $userId): array
{
    $meta = examsphere_profile_role_meta($role);
    if ($meta === null || $userId <= 0) {
        return ['ok' => false, 'message' => 'Invalid role or user id.'];
    }

    $table = $meta['table'];
    $idCol = $meta['id_col'];
    $stmt  = $conn->prepare("SELECT profile_picture_path FROM $table WHERE $idCol = ?");
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $res = $stmt->get_result();
    $row = $res ? $res->fetch_assoc() : null;
    $stmt->close();

    if (!$row) {
        return ['ok' => false, 'message' => 'User not found.'];
    }

    $old = $row['profile_picture_path'] ?? '';
    if ($old === '' || $old === null) {
        return ['ok' => true, 'message' => 'No profile picture to remove.'];
    }

    $upd = $conn->prepare("UPDATE $table SET profile_picture_path = NULL WHERE $idCol = ?");
    $upd->bind_param('i', $userId);
    if (!$upd->execute()) {
        $upd->close();
        return ['ok' => false, 'message' => 'Database update failed.'];
    }
    $upd->close();

    $oldFile = __DIR__ . '/../' . ltrim($old, '/');
    if (is_file($oldFile)) {
        @unlink($oldFile);
    }

    return ['ok' => true, 'message' => 'Profile picture removed.'];
}
