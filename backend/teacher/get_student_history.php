<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once '../config/db.php';

$studentId = (int)($_GET['student_id'] ?? 0);
if (!$studentId) {
    echo json_encode([]);
    exit;
}

// Fetch all submissions for this student, with exam title and percentage
$stmt = $conn->prepare("
    SELECT 
        e.title AS exam_title,
        sub.total_score,
        (SELECT SUM(q.points) FROM questions q WHERE q.exam_id = sub.exam_id) AS total_points,
        ROUND(sub.total_score / (SELECT SUM(q.points) FROM questions q WHERE q.exam_id = sub.exam_id) * 100, 1) AS percentage,
        sub.submitted_at
    FROM submissions sub
    JOIN exams e ON sub.exam_id = e.exam_id
    WHERE sub.student_id = ? AND sub.is_submitted = 1
    ORDER BY sub.submitted_at DESC
");
$stmt->bind_param('i', $studentId);
$stmt->execute();
$result = $stmt->get_result();

$history = [];
while ($row = $result->fetch_assoc()) {
    $history[] = $row;
}
echo json_encode($history);
$stmt->close();
$conn->close();