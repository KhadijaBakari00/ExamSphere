<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once 'config/db.php';

$studentId = (int)($_GET['student_id'] ?? 0);
$exams = [];

$res = $conn->query("
    SELECT e.exam_id, e.title, e.subject, e.start_time, e.duration_minutes
    FROM exams e
    WHERE e.status = 'published' AND e.end_time > NOW()
    AND e.exam_id NOT IN (
        SELECT exam_id FROM submissions WHERE student_id = $studentId AND is_submitted = 1
    )
    ORDER BY e.start_time ASC
");

while ($row = $res->fetch_assoc()) {
    $row['date'] = date('d M Y', strtotime($row['start_time']));
    $row['time'] = date('H:i', strtotime($row['start_time']));
    $exams[] = $row;
}

echo json_encode($exams);
$conn->close();
