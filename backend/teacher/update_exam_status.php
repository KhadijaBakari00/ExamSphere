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

$examId    = (int)($data['exam_id'] ?? 0);
$teacherId = (int)($data['teacher_id'] ?? 0);
$newStatus = trim($data['status'] ?? '');
$allowed   = ['draft', 'published'];

if (!$examId || !$teacherId || !in_array($newStatus, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Invalid parameters.']);
    exit;
}

// Verify ownership
$stmt = $conn->prepare("SELECT exam_id FROM exams WHERE exam_id = ? AND teacher_id = ?");
$stmt->bind_param('ii', $examId, $teacherId);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Exam not found or not authorised.']);
    exit;
}
$stmt->close();

$updateStmt = $conn->prepare("UPDATE exams SET status = ? WHERE exam_id = ?");
$updateStmt->bind_param('si', $newStatus, $examId);
if ($updateStmt->execute()) {
    echo json_encode(['success' => true, 'message' => "Exam status changed to $newStatus."]);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error.']);
}
$updateStmt->close();
$conn->close();