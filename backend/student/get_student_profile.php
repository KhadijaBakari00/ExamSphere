<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';
require_once '../config/profile_picture.php';

$studentId = (int)($_GET['student_id'] ?? 0);
if (!$studentId) {
    echo json_encode(['success' => false, 'message' => 'No student ID provided.']);
    exit;
}

$stmt = $conn->prepare("SELECT student_number, first_name, last_name, email, profile_picture_path, created_at FROM students WHERE student_id = ?");
$stmt->bind_param('i', $studentId);
$stmt->execute();
$result = $stmt->get_result();
$student = $result->fetch_assoc();
$stmt->close();

if ($student) {
    $student['profile_picture_url'] = examsphere_profile_picture_url($student['profile_picture_path'] ?? null);
}

// Stats
$totalExams = $conn->query("SELECT COUNT(*) AS cnt FROM submissions WHERE student_id = $studentId AND is_submitted = 1")->fetch_object()->cnt;
$avgRow = $conn->query("
    SELECT AVG(sub.total_score / (SELECT SUM(points) FROM questions WHERE exam_id = sub.exam_id) * 100) AS avg_score
    FROM submissions sub
    WHERE sub.student_id = $studentId AND sub.is_submitted = 1
")->fetch_object();
$avgScore = round($avgRow->avg_score ?? 0, 1);

echo json_encode([
    'success' => true,
    'student' => $student,
    'total_exams_taken' => (int)$totalExams,
    'average_score' => $avgScore
]);
$conn->close();