<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once 'config/db.php';

$exams = [];
$res = $conn->query("
    SELECT e.exam_id, e.title, e.subject, e.start_time, e.end_time, e.status,
           (SELECT COUNT(*) FROM submissions WHERE exam_id = e.exam_id) AS students
    FROM exams e
    WHERE e.status = 'published'
    ORDER BY e.start_time DESC
");

while ($row = $res->fetch_assoc()) {
    $row['date'] = date('d M Y', strtotime($row['start_time']));
    $row['time'] = date('H:i', strtotime($row['start_time']));
    $exams[] = $row;
}

echo json_encode($exams);
$conn->close();
