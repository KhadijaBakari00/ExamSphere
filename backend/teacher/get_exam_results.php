<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';

$examId    = (int)($_GET['exam_id'] ?? 0);
$teacherId = (int)($_GET['teacher_id'] ?? 0);

if (!$examId || !$teacherId) {
    echo json_encode([]);
    exit;
}

$stmt = $conn->prepare("
    SELECT
        s.student_id,
        s.student_number,
        s.first_name,
        s.last_name,
        s.email,
        sub.submission_id,
        sub.total_score,
        (SELECT SUM(points) FROM questions WHERE exam_id = sub.exam_id) AS total_points,
        ROUND(sub.total_score / (SELECT SUM(points) FROM questions WHERE exam_id = sub.exam_id) * 100, 1) AS percentage,
        sub.submitted_at
    FROM submissions sub
    JOIN students s ON sub.student_id = s.student_id
    JOIN exams e ON sub.exam_id = e.exam_id
    WHERE sub.exam_id = ? AND e.teacher_id = ? AND sub.is_submitted = 1
    ORDER BY s.last_name, s.first_name
");
$stmt->bind_param('ii', $examId, $teacherId);
$stmt->execute();
$res = $stmt->get_result();

$results = [];
while ($row = $res->fetch_assoc()) {
    $results[] = $row;
}

echo json_encode($results);
$stmt->close();
$conn->close();