<?php
/**
 * Shared helpers for password reset endpoints.
 * Include ../config/db.php before this file so $conn exists.
 */

function examsphere_json_headers(): void
{
    header('Content-Type: application/json');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    // Any Vite dev port (5173, 5174, …) + IPv6 localhost
    if ($origin !== '' && preg_match('#^http://(localhost|127\\.0\\.0\\.1|\\[::1\\])(:\\d+)?$#', $origin)) {
        header('Access-Control-Allow-Origin: ' . $origin);
    } else {
        header('Access-Control-Allow-Origin: http://localhost:5173');
    }
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
}

function examsphere_validate_ciu_email(string $email): bool
{
    $email = strtolower(trim($email));
    $studentRx = '/^[0-9]{8}@student\.ciu\.edu\.tr$/';
    $staffRx   = '/^[a-z0-9._%+\-]+@ciu\.edu\.tr$/';
    return (bool)(preg_match($studentRx, $email) || preg_match($staffRx, $email));
}

function examsphere_email_registered(mysqli $conn, string $email): bool
{
    $tables = ['admins', 'teachers', 'students'];
    foreach ($tables as $table) {
        $stmt = $conn->prepare("SELECT 1 FROM $table WHERE email = ? LIMIT 1");
        if (!$stmt) {
            continue;
        }
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $stmt->store_result();
        $ok = $stmt->num_rows > 0;
        $stmt->close();
        if ($ok) {
            return true;
        }
    }
    return false;
}

function examsphere_password_policy_ok(string $password): ?string
{
    if (strlen($password) < 8) {
        return 'Password must be at least 8 characters.';
    }
    if (!preg_match('/[A-Z]/', $password)) {
        return 'Password must include an uppercase letter.';
    }
    if (!preg_match('/[0-9]/', $password)) {
        return 'Password must include a number.';
    }
    return null;
}

/**
 * @return array{table:string,role:string,id_col:string}|null
 */
function examsphere_lookup_account(mysqli $conn, string $email): ?array
{
    $map = [
        'admins'   => ['role' => 'admin', 'id_col' => 'admin_id'],
        'teachers' => ['role' => 'teacher', 'id_col' => 'teacher_id'],
        'students' => ['role' => 'student', 'id_col' => 'student_id'],
    ];
    foreach ($map as $table => $meta) {
        $stmt = $conn->prepare("SELECT {$meta['id_col']} FROM $table WHERE email = ? LIMIT 1");
        if (!$stmt) {
            continue;
        }
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $res = $stmt->get_result();
        if ($res && $res->num_rows > 0) {
            $stmt->close();
            return ['table' => $table, 'role' => $meta['role'], 'id_col' => $meta['id_col']];
        }
        $stmt->close();
    }
    return null;
}
