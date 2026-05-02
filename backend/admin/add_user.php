<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$name   = trim($data['name']   ?? '');
$email  = trim($data['email'] ?? '');
$role   = $data['role']  ?? '';
$status = $data['status'] ?? 'Active';

if (!$name || !$email || !$role) {
    echo json_encode(['success' => false, 'message' => 'Missing fields.']);
    exit;
}

// Split name into first/last
$parts = explode(' ', $name, 2);
$firstName = $parts[0];
$lastName  = $parts[1] ?? '';

$passwordHash = password_hash('password123', PASSWORD_BCRYPT); // default password

$table = '';
$idCol = '';
switch ($role) {
    case 'Student':
        $table = 'students';
        $idCol = 'student_id';
        // Extract student number from email if CIU
        preg_match('/^([0-9]{8})@student\.ciu\.edu\.tr$/i', $email, $m);
        $studentNumber = $m[1] ?? null;
        $stmt = $conn->prepare("INSERT INTO students (first_name, last_name, email, password_hash, student_number) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param('sssss', $firstName, $lastName, $email, $passwordHash, $studentNumber);
        break;
    case 'Teacher':
        $table = 'teachers';
        $idCol = 'teacher_id';
        $stmt = $conn->prepare("INSERT INTO teachers (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)");
        $stmt->bind_param('ssss', $firstName, $lastName, $email, $passwordHash);
        break;
    case 'Admin':
        $table = 'admins';
        $idCol = 'admin_id';
        $stmt = $conn->prepare("INSERT INTO admins (first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?)");
        $stmt->bind_param('ssss', $firstName, $lastName, $email, $passwordHash);
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid role.']);
        exit;
}

if ($stmt->execute()) {
    $newId = $conn->insert_id;
    echo json_encode(['success' => true, 'user_id' => $newId]);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error.']);
}
$stmt->close();
$conn->close();
