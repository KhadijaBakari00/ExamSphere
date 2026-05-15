<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/profile_picture.php';

$adminId = (int)($_GET['admin_id'] ?? 0);
if (!$adminId) {
    echo json_encode(['success' => false, 'message' => 'Admin ID required.']);
    exit;
}

$stmt = $conn->prepare(
    'SELECT admin_id, first_name, last_name, email, role, profile_picture_path, created_at FROM admins WHERE admin_id = ?'
);
$stmt->bind_param('i', $adminId);
$stmt->execute();
$result = $stmt->get_result();
$admin  = $result ? $result->fetch_assoc() : null;
$stmt->close();

if (!$admin) {
    echo json_encode(['success' => false, 'message' => 'Admin not found.']);
    $conn->close();
    exit;
}

$admin['profile_picture_url'] = examsphere_profile_picture_url($admin['profile_picture_path'] ?? null);

echo json_encode(['success' => true, 'admin' => $admin]);
$conn->close();
