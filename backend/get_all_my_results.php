<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once 'config/db.php';

$studentId = (int)($_GET['student_id'] ?? 0);
if (!$studentId) { echo json_encode([]); exit; }

$res = $conn->query("
    SELECT e.title AS exam_name, sub.submitted_at AS date,
           sub.total_score,
           (SELECT SUM(points) FROM questions WHERE exam_id = sub.exam_id) AS total_points,
           ROUND(sub.total_score / (SELECT SUM(points) FROM questions WHERE exam_id = sub.exam_id) * 100, 1) AS percentage
    FROM submissions sub
    JOIN exams e ON sub.exam_id = e.exam_id
    WHERE sub.student_id = $studentId AND sub.is_submitted = 1
    ORDER BY sub.submitted_at DESC
");
$results = [];
while ($row = $res->fetch_assoc()) {
    $row['date'] = date('d M Y, H:i', strtotime($row['date']));
    $results[] = $row;
}
echo json_encode($results);
$conn->close();
