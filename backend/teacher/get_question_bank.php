<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';
$teacherId = (int)($_GET['teacher_id'] ?? 0);
if (!$teacherId) { echo json_encode([]); exit; }

$stmt = $conn->prepare("
  SELECT q.*, e.title AS exam_title
  FROM questions q
  JOIN exams e ON q.exam_id = e.exam_id
  WHERE e.teacher_id = ?
  ORDER BY q.question_id DESC
");
$stmt->bind_param('i', $teacherId);
$stmt->execute();
$res = $stmt->get_result();
$questions = [];
while ($row = $res->fetch_assoc()) {
  // Fetch options
  $qId = $row['question_id'];
  $optRes = $conn->query("SELECT option_id, option_label, option_text, is_correct FROM options WHERE question_id = $qId ORDER BY option_label");
  $row['options'] = [];
  while ($opt = $optRes->fetch_assoc()) { $row['options'][] = $opt; }
  $questions[] = $row;
}
echo json_encode($questions);
$conn->close();