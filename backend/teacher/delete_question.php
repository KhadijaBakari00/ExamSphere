<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once '../config/db.php';

$data      = json_decode(file_get_contents('php://input'), true);
$questionId = (int)($data['question_id'] ?? 0);
$teacherId  = (int)($data['teacher_id']  ?? 0);

if (!$questionId || !$teacherId) {
    echo json_encode(['success' => false, 'message' => 'Missing fields.']); exit;
}

// Verify ownership — question must belong to one of this teacher's exams
$check = $conn->prepare("
    SELECT q.question_id FROM questions q
    JOIN exams e ON q.exam_id = e.exam_id
    WHERE q.question_id = ? AND e.teacher_id = ?
");
$check->bind_param('ii', $questionId, $teacherId);
$check->execute();
$check->store_result();
if ($check->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Not found or not authorised.']); exit;
}
$check->close();

$stmt = $conn->prepare("DELETE FROM questions WHERE question_id = ?");
$stmt->bind_param('i', $questionId);
echo $stmt->execute()
    ? json_encode(['success' => true])
    : json_encode(['success' => false, 'message' => 'Database error.']);
$stmt->close();
$conn->close();
?>
