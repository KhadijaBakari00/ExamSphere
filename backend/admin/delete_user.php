<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$userId = (int)($data['user_id'] ?? 0);
$role   = $data['role'] ?? '';

if (!$userId || !$role) {
    echo json_encode(['success' => false, 'message' => 'Missing fields.']);
    exit;
}

$table = '';
switch ($role) {
    case 'Student': $table = 'students'; $col = 'student_id'; break;
    case 'Teacher': $table = 'teachers'; $col = 'teacher_id'; break;
    case 'Admin':   $table = 'admins';   $col = 'admin_id';   break;
    default: echo json_encode(['success' => false]); exit;
}

$stmt = $conn->prepare("DELETE FROM $table WHERE $col = ?");
$stmt->bind_param('i', $userId);
$success = $stmt->execute();
echo json_encode(['success' => $success]);
$stmt->close();
$conn->close();