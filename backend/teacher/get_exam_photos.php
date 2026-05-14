<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
require_once '../config/db.php';

$examId    = (int)($_GET['exam_id']    ?? 0);
$studentId = (int)($_GET['student_id'] ?? 0);

if (!$examId || !$studentId) {
    echo json_encode(['success' => false, 'message' => 'exam_id and student_id required.']);
    exit;
}

// Find the submission
$stmt = $conn->prepare("SELECT submission_id FROM submissions WHERE exam_id = ? AND student_id = ? LIMIT 1");
$stmt->bind_param('ii', $examId, $studentId);
$stmt->execute();
$sub = $stmt->get_result()->fetch_assoc();
if (!$sub) {
    echo json_encode(['success' => false, 'message' => 'No submission found.']);
    exit;
}
$submissionId = $sub['submission_id'];

// Fetch photos
$photos = [];
$res = $conn->query("SELECT photo_path, captured_at FROM exam_photos WHERE submission_id = $submissionId ORDER BY captured_at ASC");
while ($row = $res->fetch_assoc()) {
    // Convert server path to URL
    $row['url'] = 'http://localhost/ExamSphere/backend/uploads/photos/' . basename($row['photo_path']);
    $photos[] = $row;
}

echo json_encode(['success' => true, 'photos' => $photos]);
$conn->close();