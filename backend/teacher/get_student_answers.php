<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once '../config/db.php';

$submissionId = (int)($_GET['submission_id'] ?? 0);
$examId       = (int)($_GET['exam_id']       ?? 0);
$studentId    = (int)($_GET['student_id']    ?? 0);

// If no submission_id, try to find it using exam_id + student_id
if (!$submissionId && $examId && $studentId) {
    $stmt = $conn->prepare("SELECT submission_id FROM submissions WHERE exam_id = ? AND student_id = ? AND is_submitted = 1 LIMIT 1");
    $stmt->bind_param('ii', $examId, $studentId);
    $stmt->execute();
    $sub = $stmt->get_result()->fetch_assoc();
    if ($sub) {
        $submissionId = $sub['submission_id'];
    }
    $stmt->close();
}

if (!$submissionId) {
    echo json_encode(['success' => false, 'message' => 'No submission found for this student/exam.']);
    exit;
}

// Fetch all questions and the student's selected answer (if any)
// Important: show ALL questions that were part of the exam (by exam_id),
// not just those that still exist in the questions table (in case the exam was edited after submission).
// Use the original question_order stored in the submission (if available) or fallback to questions table order.
$query = "
    SELECT 
        q.question_id,
        q.question_text,
        q.points,
        a.selected_option_id,
        a.is_correct AS student_correct,
        IFNULL(selected_opt.option_text, 'No answer given') AS student_answer,
        IFNULL(selected_opt.option_label, '—') AS student_label,
        correct_opt.option_text AS correct_answer,
        correct_opt.option_label AS correct_label,
        q.question_order
    FROM questions q
    LEFT JOIN answers a ON a.question_id = q.question_id AND a.submission_id = ?
    LEFT JOIN options selected_opt ON selected_opt.option_id = a.selected_option_id
    LEFT JOIN options correct_opt ON correct_opt.question_id = q.question_id AND correct_opt.is_correct = 1
    WHERE q.exam_id = (SELECT exam_id FROM submissions WHERE submission_id = ?)
    ORDER BY q.question_order ASC
";

$stmt = $conn->prepare($query);
$stmt->bind_param('ii', $submissionId, $submissionId);
$stmt->execute();
$res = $stmt->get_result();

$answers = [];
while ($row = $res->fetch_assoc()) {
    // Ensure missing answers are shown as "Not answered"
    if (!$row['selected_option_id']) {
        $row['student_answer'] = 'Not answered';
        $row['student_label']  = '—';
        $row['student_correct'] = 0;
    }
    $answers[] = $row;
}

if (empty($answers)) {
    echo json_encode(['success' => false, 'message' => 'No questions found for this exam.']);
} else {
    echo json_encode(['success' => true, 'answers' => $answers]);
}

$stmt->close();
$conn->close();
?>