<?php
// backend/exam/create_question.php
// Receives a question block from CreateQuestion.jsx and saves it to the DB.

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

// ── DB connection ─────────────────────────────────────────────
$host   = 'localhost';
$db     = 'exam_platform';
$user   = 'root';
$pass   = '';
$charset = 'utf8mb4';

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$db;charset=$charset",
        $user,
        $pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
    exit;
}

// ── Parse input ───────────────────────────────────────────────
$body = json_decode(file_get_contents('php://input'), true);

if (!$body) {
    echo json_encode(['success' => false, 'message' => 'Invalid JSON.']);
    exit;
}

// Required fields
$exam_id            = isset($body['exam_id'])       ? (int)$body['exam_id']       : null;
$question_text      = isset($body['question_text'])  ? trim($body['question_text']) : '';
$points             = isset($body['points'])         ? (int)$body['points']         : 5;
$question_order     = isset($body['question_order']) ? (int)$body['question_order'] : 1;
$subject_tag        = isset($body['subject_tag'])    ? trim($body['subject_tag'])    : null;
$topic_tag          = isset($body['topic_tag'])      ? trim($body['topic_tag'])      : null;
$difficulty         = isset($body['difficulty'])     ? trim($body['difficulty'])     : 'medium';
$expected_time_mins = isset($body['expected_time_mins']) ? (int)$body['expected_time_mins'] : 2;
$options            = isset($body['options'])        ? $body['options']              : [];

// ── Validation ────────────────────────────────────────────────
if (empty($question_text)) {
    echo json_encode(['success' => false, 'message' => 'Question text is required.']);
    exit;
}

if (count($options) !== 4) {
    echo json_encode(['success' => false, 'message' => 'Exactly 4 options are required.']);
    exit;
}

$correctCount = 0;
foreach ($options as $opt) {
    if (empty(trim($opt['text']))) {
        echo json_encode(['success' => false, 'message' => 'All option texts are required.']);
        exit;
    }
    if (!empty($opt['is_correct'])) $correctCount++;
}

if ($correctCount !== 1) {
    echo json_encode(['success' => false, 'message' => 'Exactly one correct answer is required.']);
    exit;
}

if (!in_array($difficulty, ['easy', 'medium', 'hard'])) {
    $difficulty = 'medium';
}

// ── Insert question ───────────────────────────────────────────
try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("
        INSERT INTO questions
            (exam_id, question_text, question_order, points, subject_tag, topic_tag, difficulty, expected_time_mins)
        VALUES
            (:exam_id, :question_text, :question_order, :points, :subject_tag, :topic_tag, :difficulty, :expected_time_mins)
    ");

    $stmt->execute([
        ':exam_id'            => $exam_id,
        ':question_text'      => $question_text,
        ':question_order'     => $question_order,
        ':points'             => $points,
        ':subject_tag'        => $subject_tag,
        ':topic_tag'          => $topic_tag,
        ':difficulty'         => $difficulty,
        ':expected_time_mins' => $expected_time_mins,
    ]);

    $question_id = $pdo->lastInsertId();

    // ── Insert options ────────────────────────────────────────
    $optStmt = $pdo->prepare("
        INSERT INTO options (question_id, option_label, option_text, is_correct)
        VALUES (:question_id, :option_label, :option_text, :is_correct)
    ");

    foreach ($options as $opt) {
        $optStmt->execute([
            ':question_id'  => $question_id,
            ':option_label' => strtoupper(trim($opt['label'])),
            ':option_text'  => trim($opt['text']),
            ':is_correct'   => !empty($opt['is_correct']) ? 1 : 0,
        ]);
    }

    $pdo->commit();

    echo json_encode([
        'success'     => true,
        'question_id' => (int)$question_id,
        'message'     => 'Question saved successfully.',
    ]);

} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to save question.']);
}
