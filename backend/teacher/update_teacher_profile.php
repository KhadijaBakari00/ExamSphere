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

$teacherId = (int)($data['teacher_id'] ?? 0);
$firstName = trim($data['first_name'] ?? '');
$lastName  = trim($data['last_name'] ?? '');
$email     = strtolower(trim($data['email'] ?? ''));

if (!$teacherId || !$firstName || !$lastName || !$email) {
    echo json_encode(['success' => false, 'message' => 'All fields are required.']);
    exit;
}

// Validate email format (basic)
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email format.']);
    exit;
}

// Check if email already exists on another teacher account
$checkStmt = $conn->prepare("SELECT teacher_id FROM teachers WHERE email = ? AND teacher_id != ?");
$checkStmt->bind_param('si', $email, $teacherId);
$checkStmt->execute();
$checkStmt->store_result();
if ($checkStmt->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'Email is already in use.']);
    exit;
}
$checkStmt->close();

$updateStmt = $conn->prepare("UPDATE teachers SET first_name = ?, last_name = ?, email = ? WHERE teacher_id = ?");
$updateStmt->bind_param('sssi', $firstName, $lastName, $email, $teacherId);
if ($updateStmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Profile updated successfully.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error.']);
}
$updateStmt->close();
$conn->close();