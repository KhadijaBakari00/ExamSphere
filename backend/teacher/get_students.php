<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';

// We'll return all students with their exam stats (submissions linked to this teacher's exams)
$teacherId = (int)($_GET['teacher_id'] ?? 0);
$query = "
  SELECT
    s.student_id, s.student_number, s.first_name, s.last_name, s.email, s.group_name,
    COUNT(sub.submission_id) AS exams_taken,
    ROUND(AVG(sub.total_score / (SELECT SUM(q.points) FROM questions q WHERE q.exam_id = sub.exam_id) * 100), 1) AS avg_score
  FROM students s
  LEFT JOIN submissions sub ON s.student_id = sub.student_id
  LEFT JOIN exams e ON sub.exam_id = e.exam_id AND e.teacher_id = ?
  GROUP BY s.student_id
  ORDER BY s.first_name
";
$stmt = $conn->prepare($query);
$stmt->bind_param('i', $teacherId);
$stmt->execute();
$res = $stmt->get_result();
$students = [];
while ($row = $res->fetch_assoc()) { $students[] = $row; }
echo json_encode($students);
$conn->close();