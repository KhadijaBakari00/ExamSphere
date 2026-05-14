<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Invalid input.']);
    exit;
}

$teacherId    = (int)($data['teacher_id'] ?? 0);
$title        = trim($data['title']        ?? '');
$description  = trim($data['description']  ?? '');
$subject      = trim($data['subject']      ?? '');
$examPassword = trim($data['exam_password'] ?? '');
$startTime    = trim($data['start_time']   ?? '');
$endTime      = trim($data['end_time']     ?? '');
$duration     = (int)($data['duration_minutes'] ?? 60);
$passingGrade = floatval($data['passing_grade'] ?? 50);          // ← NEW
$questions    = $data['questions'] ?? [];

if (!$teacherId || !$title || !$subject || !$startTime || !$endTime || !$examPassword) {
    echo json_encode(['success' => false, 'message' => 'Required fields missing.']);
    exit;
}

$conn->begin_transaction();
try {
    // Insert exam – note passing_grade is the 9th value
    $stmt = $conn->prepare("
        INSERT INTO exams (teacher_id, title, description, subject, exam_password,
                           start_time, end_time, duration_minutes, passing_grade, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
    ");
    $stmt->bind_param('issssssid', $teacherId, $title, $description, $subject,
                      $examPassword, $startTime, $endTime, $duration, $passingGrade);
    $stmt->execute();
    $examId = $conn->insert_id;
    $stmt->close();

    // Insert questions
    $qStmt = $conn->prepare("
        INSERT INTO questions (exam_id, question_text, question_order, points,
                               subject_tag, topic_tag, difficulty, expected_time_mins)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $optStmt = $conn->prepare("
        INSERT INTO options (question_id, option_label, option_text, is_correct)
        VALUES (?, ?, ?, ?)
    ");

    foreach ($questions as $q) {
        $qText   = trim($q['question_text'] ?? '');
        $order   = (int)($q['question_order'] ?? 1);
        $points  = (int)($q['points'] ?? 5);
        $subTag  = trim($q['subject_tag'] ?? '');
        $topTag  = trim($q['topic_tag'] ?? '');
        $diff    = in_array($q['difficulty'] ?? 'medium', ['easy','medium','hard'])
                   ? $q['difficulty'] : 'medium';
        $expTime = (int)($q['expected_time_mins'] ?? 2);
        $options = $q['options'] ?? [];

        $qStmt->bind_param('isiissii', $examId, $qText, $order, $points,
                           $subTag, $topTag, $diff, $expTime);
        $qStmt->execute();
        $questionId = $conn->insert_id;

        $labels = ['A','B','C','D','E','F','G','H'];   // up to 8 options
        foreach ($options as $idx => $opt) {
            $label     = $labels[$idx] ?? chr(65 + $idx);
            $optText   = trim($opt['text'] ?? $opt['option_text'] ?? '');
            $isCorrect = !empty($opt['is_correct']) ? 1 : 0;
            $optStmt->bind_param('issi', $questionId, $label, $optText, $isCorrect);
            $optStmt->execute();
        }
    }

    $qStmt->close();
    $optStmt->close();

    $conn->commit();
    echo json_encode(['success' => true, 'exam_id' => $examId, 'message' => 'Exam created successfully.']);
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error.']);
}
$conn->close();