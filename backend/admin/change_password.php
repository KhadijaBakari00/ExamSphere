<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$adminId         = (int)($data['admin_id'] ?? 0);
$currentPassword = $data['current_password'] ?? '';
$newPassword     = $data['new_password'] ?? '';
$confirmPassword = $data['confirm_password'] ?? '';

if (!$adminId || !$currentPassword || !$newPassword || !$confirmPassword) {
    echo json_encode(['success'=>false, 'message'=>'All fields required.']);
    exit;
}
if ($newPassword !== $confirmPassword) {
    echo json_encode(['success'=>false, 'message'=>'Passwords do not match.']);
    exit;
}
if (strlen($newPassword) < 6) {
    echo json_encode(['success'=>false, 'message'=>'Minimum 6 characters.']);
    exit;
}

$stmt = $conn->prepare("SELECT password_hash FROM admins WHERE admin_id = ?");
$stmt->bind_param('i', $adminId);
$stmt->execute();
$stmt->bind_result($hash);
if (!$stmt->fetch()) { echo json_encode(['success'=>false]); exit; }
$stmt->close();

if (!password_verify($currentPassword, $hash)) {
    echo json_encode(['success'=>false, 'message'=>'Current password incorrect.']);
    exit;
}

$newHash = password_hash($newPassword, PASSWORD_BCRYPT);
$stmt = $conn->prepare("UPDATE admins SET password_hash = ? WHERE admin_id = ?");
$stmt->bind_param('si', $newHash, $adminId);
echo json_encode(['success' => $stmt->execute()]);