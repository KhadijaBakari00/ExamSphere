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

if (!$examId || !$teacherId) {
    echo json_encode(['success' => false, 'message' => 'Missing exam ID or teacher ID.']);
    exit;
}

// Verify ownership before deleting
$stmt = $conn->prepare("SELECT exam_id FROM exams WHERE exam_id = ? AND teacher_id = ?");
$stmt->bind_param('ii', $examId, $teacherId);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Exam not found or not authorised.']);
    exit;
}
$stmt->close();

// Foreign keys are ON DELETE CASCADE, so questions, options, submissions etc. will be cleaned automatically.
$deleteStmt = $conn->prepare("DELETE FROM exams WHERE exam_id = ?");
$deleteStmt->bind_param('i', $examId);
if ($deleteStmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Exam deleted successfully.']);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error.']);
}
$deleteStmt->close();
$conn->close();