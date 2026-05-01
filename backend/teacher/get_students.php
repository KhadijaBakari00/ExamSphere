<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';

$teacherId = (int)($_GET['teacher_id'] ?? 0);
if (!$teacherId) {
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
        s.created_at,
        COUNT(sub.submission_id) AS exams_taken,
        ROUND(AVG(sub.total_score / total.pts * 100), 1) AS avg_score
    FROM students s
    LEFT JOIN submissions sub ON s.student_id = sub.student_id
    LEFT JOIN exams e ON sub.exam_id = e.exam_id AND e.teacher_id = ?
    LEFT JOIN (
        SELECT exam_id, SUM(points) AS pts FROM questions GROUP BY exam_id
    ) total ON sub.exam_id = total.exam_id
    GROUP BY s.student_id
    ORDER BY s.first_name
");
$stmt->bind_param('i', $teacherId);
$stmt->execute();
$result = $stmt->get_result();

$students = [];
while ($row = $result->fetch_assoc()) {
    $students[] = $row;
}

echo json_encode($students);
$stmt->close();
$conn->close();
