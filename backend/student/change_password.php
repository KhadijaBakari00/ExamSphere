<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$studentId       = (int)($data['student_id'] ?? 0);
$currentPassword = $data['current_password'] ?? '';
$newPassword     = $data['new_password'] ?? '';
$confirmPassword = $data['confirm_password'] ?? '';

// Log for debugging – remove later
error_log("change_password called: student_id=$studentId");

if (!$studentId || !$currentPassword || !$newPassword || !$confirmPassword) {
    echo json_encode(['success'=>false, 'message'=>'All fields are required.']);
    exit;
}
if ($newPassword !== $confirmPassword) {
    echo json_encode(['success'=>false, 'message'=>'New passwords do not match.']);
    exit;
}
if (strlen($newPassword) < 6) {
    echo json_encode(['success'=>false, 'message'=>'Password must be at least 6 characters.']);
    exit;
}

$stmt = $conn->prepare("SELECT password_hash FROM students WHERE student_id = ?");
$stmt->bind_param('i', $studentId);
$stmt->execute();
$stmt->bind_result($hash);
if (!$stmt->fetch()) {
    echo json_encode(['success'=>false, 'message'=>'Student not found.']);
    exit;
}
$stmt->close();

if (!password_verify($currentPassword, $hash)) {
    echo json_encode(['success'=>false, 'message'=>'Current password is incorrect.']);
    exit;
}

$newHash = password_hash($newPassword, PASSWORD_BCRYPT);
$updateStmt = $conn->prepare("UPDATE students SET password_hash = ? WHERE student_id = ?");
$updateStmt->bind_param('si', $newHash, $studentId);
if ($updateStmt->execute()) {
    echo json_encode(['success'=>true, 'message'=>'Password changed successfully.']);
} else {
    echo json_encode(['success'=>false, 'message'=>'Database update failed.']);
}
$updateStmt->close();
$conn->close();
?>