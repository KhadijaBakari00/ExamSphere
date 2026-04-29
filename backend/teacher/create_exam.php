<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) { echo json_encode(['success'=>false,'message'=>'Invalid input.']); exit; }

$teacherId = (int)($data['teacher_id'] ?? 0);
$title       = trim($data['title']       ?? '');
$description = trim($data['description'] ?? '');
$subject     = trim($data['subject']     ?? '');
$exam_password = trim($data['exam_password'] ?? '');
$start_time  = trim($data['start_time']  ?? '');
$end_time    = trim($data['end_time']    ?? '');
$duration    = (int)($data['duration_minutes'] ?? 60);
$questions   = $data['questions'] ?? [];

if (!$teacherId || !$title || !$subject || !$start_time || !$end_time) {
  echo json_encode(['success'=>false,'message'=>'Required fields missing.']); exit;
}

$conn->begin_transaction();
try {
  $stmt = $conn->prepare("INSERT INTO exams (teacher_id, title, description, subject, exam_password, start_time, end_time, duration_minutes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published')");
  $stmt->bind_param('issssssi', $teacherId, $title, $description, $subject, $exam_password, $start_time, $end_time, $duration);
  $stmt->execute();
  $examId = $conn->insert_id;
  $stmt->close();

  foreach ($questions as $q) {
    $qText        = trim($q['question_text'] ?? '');
    $points       = (int)($q['points'] ?? 5);
    $order        = (int)($q['question_order'] ?? 1);
    $subTag       = trim($q['subject_tag'] ?? '');
    $topicTag     = trim($q['topic_tag'] ?? '');
    $diff         = in_array($q['difficulty'] ?? 'medium', ['easy','medium','hard']) ? $q['difficulty'] : 'medium';
    $expTime      = (int)($q['expected_time_mins'] ?? 2);
    $options      = $q['options'] ?? [];

    $stmt2 = $conn->prepare("INSERT INTO questions (exam_id, question_text, question_order, points, subject_tag, topic_tag, difficulty, expected_time_mins)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt2->bind_param('isisiisi', $examId, $qText, $order, $points, $subTag, $topicTag, $diff, $expTime);
    $stmt2->execute();
    $questionId = $conn->insert_id;
    $stmt2->close();

    $optStmt = $conn->prepare("INSERT INTO options (question_id, option_label, option_text, is_correct) VALUES (?, ?, ?, ?)");
    $labels = ['A','B','C','D'];
    foreach ($options as $idx => $opt) {
      $label = $labels[$idx] ?? chr(65 + $idx);
      $optText = trim($opt['text'] ?? $opt['option_text'] ?? '');
      $isCorrect = !empty($opt['is_correct']) ? 1 : 0;
      $optStmt->bind_param('issi', $questionId, $label, $optText, $isCorrect);
      $optStmt->execute();
    }
    $optStmt->close();
  }
  $conn->commit();
  echo json_encode(['success'=>true, 'exam_id'=>$examId, 'message'=>'Exam created successfully.']);
} catch (Exception $e) {
  $conn->rollback();
  echo json_encode(['success'=>false, 'message'=>'Database error.']);
}
$conn->close();