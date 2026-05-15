<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';
require_once '../config/profile_picture.php';

$teacherId = (int)($_GET['teacher_id'] ?? 0);
if (!$teacherId) {
    echo json_encode(['success' => false, 'message' => 'Teacher ID required.']);
    exit;
}

// Teacher details
$stmt = $conn->prepare("SELECT teacher_id, first_name, last_name, email, profile_picture_path, created_at FROM teachers WHERE teacher_id = ?");
$stmt->bind_param('i', $teacherId);
$stmt->execute();
$result = $stmt->get_result();
if (!$row = $result->fetch_assoc()) {
    echo json_encode(['success' => false, 'message' => 'Teacher not found.']);
    exit;
}
$stmt->close();

$row['profile_picture_url'] = examsphere_profile_picture_url($row['profile_picture_path'] ?? null);

// Activity stats
$stats = [];
$stats['total_exams'] = $conn->query("SELECT COUNT(*) AS cnt FROM exams WHERE teacher_id = $teacherId")->fetch_object()->cnt;
$stats['total_students'] = $conn->query("SELECT COUNT(DISTINCT s.student_id) AS cnt FROM students s JOIN submissions sub ON s.student_id = sub.student_id JOIN exams e ON sub.exam_id = e.exam_id WHERE e.teacher_id = $teacherId")->fetch_object()->cnt;
$stats['total_questions'] = $conn->query("SELECT COUNT(*) AS cnt FROM questions q JOIN exams e ON q.exam_id = e.exam_id WHERE e.teacher_id = $teacherId")->fetch_object()->cnt;

echo json_encode([
    'success' => true,
    'teacher' => $row,
    'stats'   => $stats
]);
$conn->close();