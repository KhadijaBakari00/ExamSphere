<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';

$teacherId = (int)($_GET['teacher_id'] ?? 0);
if (!$teacherId) {
    echo json_encode(['success' => false, 'message' => 'Teacher ID required.']);
    exit;
}

// Fetch exams with student count
$exams = [];
$stmt = $conn->prepare("
    SELECT e.*, (SELECT COUNT(DISTINCT s.student_id) FROM submissions s WHERE s.exam_id = e.exam_id) AS student_count
    FROM exams e
    WHERE e.teacher_id = ?
    ORDER BY e.start_time DESC
");
$stmt->bind_param('i', $teacherId);
$stmt->execute();
$res = $stmt->get_result();
while ($row = $res->fetch_assoc()) { $exams[] = $row; }
$stmt->close();

// Stats
$totalExams = count($exams);
$totalStudents = $conn->query("
    SELECT COUNT(DISTINCT s.student_id) AS cnt
    FROM students s
    JOIN submissions sub ON s.student_id = sub.student_id
    JOIN exams e ON sub.exam_id = e.exam_id
    WHERE e.teacher_id = $teacherId
")->fetch_object()->cnt;

$totalQuestions = $conn->query("
    SELECT COUNT(*) AS cnt
    FROM questions q
    JOIN exams e ON q.exam_id = e.exam_id
    WHERE e.teacher_id = $teacherId
")->fetch_object()->cnt;

// Performance: average score per subject (for the bar chart)
$perfRes = $conn->query("
    SELECT e.subject,
           ROUND(AVG(sub.total_score / total.pts * 100), 1) AS avg
    FROM submissions sub
    JOIN exams e ON sub.exam_id = e.exam_id
    JOIN (
        SELECT exam_id, SUM(points) AS pts FROM questions GROUP BY exam_id
    ) total ON sub.exam_id = total.exam_id
    WHERE e.teacher_id = $teacherId
      AND sub.is_submitted = 1
      AND e.subject IS NOT NULL
    GROUP BY e.subject
    ORDER BY avg DESC
    LIMIT 6
");
$performance = [];
while ($row = $perfRes->fetch_assoc()) {
    $performance[] = $row;
}

echo json_encode([
    'success'         => true,
    'exams'           => $exams,
    'total_exams'     => $totalExams,
    'total_students'  => (int)$totalStudents,
    'total_questions' => (int)$totalQuestions,
    'performance'     => $performance,
]);
$conn->close();
