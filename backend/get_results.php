<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once 'config/db.php';

$studentId = (int)($_GET['student_id'] ?? 0);
$results = [];

$res = $conn->query("
    SELECT e.title AS name, sub.submitted_at AS date,
           ROUND(sub.total_score / total.points * 100, 1) AS score
    FROM submissions sub
    JOIN exams e ON sub.exam_id = e.exam_id
    JOIN (
        SELECT exam_id, SUM(points) AS points FROM questions GROUP BY exam_id
    ) total ON sub.exam_id = total.exam_id
    WHERE sub.student_id = $studentId AND sub.is_submitted = 1
    ORDER BY sub.submitted_at DESC
    LIMIT 5
");

while ($row = $res->fetch_assoc()) {
    $row['date'] = date('d M Y', strtotime($row['date']));
    $results[] = $row;
}

echo json_encode($results);
$conn->close();
