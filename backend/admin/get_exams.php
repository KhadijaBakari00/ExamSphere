<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';

$res = $conn->query("SELECT e.exam_id, e.title, e.subject, e.status, CONCAT(t.first_name, ' ', t.last_name) AS teacher_name
    FROM exams e JOIN teachers t ON e.teacher_id = t.teacher_id ORDER BY e.created_at DESC");
$exams = [];
while ($row = $res->fetch_assoc()) $exams[] = $row;
echo json_encode($exams);
$conn->close();