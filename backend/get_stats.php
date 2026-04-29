<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once 'config/db.php';

$studentId = (int)($_GET['student_id'] ?? 0);
$response = ['upcoming' => 0, 'completed' => 0, 'avg_score' => 0];

if (!$studentId) {
    echo json_encode($response);
    exit;
}

// Upcoming: published exams that haven't ended AND the student hasn't submitted
$upcoming = $conn->query("
    SELECT COUNT(*) AS cnt FROM exams e
    WHERE e.status = 'published' AND e.end_time > NOW()
    AND e.exam_id NOT IN (
        SELECT exam_id FROM submissions WHERE student_id = $studentId AND is_submitted = 1
    )
")->fetch_object()->cnt;

// Completed submissions
$completed = $conn->query("SELECT COUNT(*) AS cnt FROM submissions WHERE student_id = $studentId AND is_submitted = 1")->fetch_object()->cnt;

// Average score (percentage)
$avgRow = $conn->query("
    SELECT AVG(sub.total_score / total.points * 100) AS avg_score
    FROM submissions sub
    JOIN (
        SELECT exam_id, SUM(points) AS points FROM questions GROUP BY exam_id
    ) total ON sub.exam_id = total.exam_id
    WHERE sub.student_id = $studentId AND sub.is_submitted = 1
")->fetch_object();

echo json_encode([
    'upcoming'  => (int)$upcoming,
    'completed' => (int)$completed,
    'avg_score' => round($avgRow->avg_score ?? 0, 1)
]);
$conn->close();
