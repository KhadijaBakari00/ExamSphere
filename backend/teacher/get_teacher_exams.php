<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';
$teacherId = (int)($_GET['teacher_id'] ?? 0);
if (!$teacherId) { echo json_encode([]); exit; }

$stmt = $conn->prepare("
  SELECT e.*, (SELECT COUNT(DISTINCT s.student_id) FROM submissions s WHERE s.exam_id = e.exam_id) AS student_count
  FROM exams e WHERE e.teacher_id = ?
  ORDER BY e.start_time DESC
");
$stmt->bind_param('i', $teacherId);
$stmt->execute();
$res = $stmt->get_result();
$exams = [];
while ($row = $res->fetch_assoc()) { $exams[] = $row; }
echo json_encode($exams);
$conn->close();