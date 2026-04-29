<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Invalid input.']);
    exit;
}

$teacherId       = (int)($data['teacher_id'] ?? 0);
$currentPassword = $data['current_password'] ?? '';
$newPassword     = $data['new_password'] ?? '';
$confirmPassword = $data['confirm_password'] ?? '';

if (!$teacherId || !$currentPassword || !$newPassword || !$confirmPassword) {
    echo json_encode(['success' => false, 'message' => 'All fields are required.']);
    exit;
}

if ($newPassword !== $confirmPassword) {
    echo json_encode(['success' => false, 'message' => 'New passwords do not match.']);
    exit;
}

if (strlen($newPassword) < 6) {
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters.']);
    exit;
}

// Retrieve current hash
$stmt = $conn->prepare("SELECT password_hash FROM teachers WHERE teacher_id = ?");
$stmt->bind_param('i', $teacherId);
$stmt->execute();
$stmt->bind_result($hash);
if (!$stmt->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Teacher not found.']);
    exit;
}
$stmt->close();

if (!password_verify($currentPassword, $hash)) {
    echo json_encode(['success' => false, 'message' => 'Current password is incorrect.']);
    exit;
}

$newHash = password_hash($newPassword, PASSWORD_BCRYPT);
$updateStmt = $conn->prepare("UPDATE teachers SET password_hash = ? WHERE teacher_id = ?");
$updateStmt->bind_param('si', $newHash, $teacherId);
if ($updateStmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Password changed successfully.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error.']);
}
$updateStmt->close();
$conn->close();
