<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$userId = (int)($data['user_id'] ?? 0);
$name   = trim($data['name']   ?? '');
$email  = trim($data['email'] ?? '');
$role   = $data['role']  ?? '';
$status = $data['status'] ?? 'Active';

if (!$userId || !$name || !$email || !$role) {
    echo json_encode(['success' => false, 'message' => 'Missing fields.']);
    exit;
}

$parts = explode(' ', $name, 2);
$firstName = $parts[0];
$lastName  = $parts[1] ?? '';

$table = '';
$idCol = '';
switch ($role) {
    case 'Student': $table = 'students'; $idCol = 'student_id'; break;
    case 'Teacher': $table = 'teachers'; $idCol = 'teacher_id'; break;
    case 'Admin':   $table = 'admins';   $idCol = 'admin_id';   break;
    default: echo json_encode(['success' => false]); exit;
}

$stmt = $conn->prepare("UPDATE $table SET first_name = ?, last_name = ?, email = ? WHERE $idCol = ?");
$stmt->bind_param('sssi', $firstName, $lastName, $email, $userId);
$success = $stmt->execute();
echo json_encode(['success' => $success]);
$stmt->close();
$conn->close();