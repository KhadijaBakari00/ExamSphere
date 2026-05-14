<?php
// backend/exam/start_exam.php
// Validates exam password, checks start time, creates submission row,
// and shuffles questions + options for this specific student.

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']); exit;
}

// ── DB ────────────────────────────────────────────────────────
$host = 'localhost'; $db = 'exam_platform'; $user = 'root'; $pass = ''; $charset = 'utf8mb4';
try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=$charset", $user, $pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed.']); exit;
}

// ── Input ─────────────────────────────────────────────────────
$body       = json_decode(file_get_contents('php://input'), true);
$examId     = isset($body['exam_id'])    ? (int)$body['exam_id']    : 0;
$studentId  = isset($body['student_id']) ? (int)$body['student_id'] : 0;
$password   = isset($body['password'])   ? trim($body['password'])   : '';

if (!$examId || !$studentId || !$password) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields.']); exit;
}

// ── Validate exam exists + password matches + start time ─────
$stmt = $pdo->prepare("SELECT exam_id, exam_password, start_time, status FROM exams WHERE exam_id = :exam_id");
$stmt->execute([':exam_id' => $examId]);
$exam = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$exam) {
    echo json_encode(['success' => false, 'message' => 'Exam not found.']); exit;
}

if ($exam['status'] !== 'published') {
    echo json_encode(['success' => false, 'message' => 'This exam is not available yet.']); exit;
}

if ($exam['exam_password'] !== $password) {
    echo json_encode(['success' => false, 'message' => 'Incorrect exam password.']); exit;
}

// ⏱️ Check if exam has started using MySQL's NOW()
$timeCheck = $pdo->prepare("SELECT exam_id FROM exams WHERE exam_id = :exam_id AND start_time <= NOW()");
$timeCheck->execute([':exam_id' => $examId]);
if ($timeCheck->rowCount() === 0) {
    echo json_encode(['success' => false, 'message' => 'This exam has not started yet.']); exit;
}

// ── Check one-attempt rule ────────────────────────────────────
$checkStmt = $pdo->prepare("
    SELECT submission_id, attempt_locked, is_submitted
    FROM submissions
    WHERE student_id = :student_id AND exam_id = :exam_id
");
$checkStmt->execute([':student_id' => $studentId, ':exam_id' => $examId]);
$existing = $checkStmt->fetch(PDO::FETCH_ASSOC);

if ($existing) {
    if ($existing['is_submitted']) {
        echo json_encode(['success' => false, 'message' => 'You have already completed this exam.']); exit;
    }
    if ($existing['attempt_locked']) {
        echo json_encode([
            'success'       => true,
            'submission_id' => (int)$existing['submission_id'],
            'resumed'       => true,
            'message'       => 'Resuming your existing session.',
        ]); exit;
    }
}

// ── Create new submission row, lock attempt ───────────────────
try {
    $insertStmt = $pdo->prepare("
        INSERT INTO submissions (student_id, exam_id, attempt_locked, time_started)
        VALUES (:student_id, :exam_id, TRUE, NOW())
    ");
    $insertStmt->execute([':student_id' => $studentId, ':exam_id' => $examId]);
    $submissionId = $pdo->lastInsertId();

    // ── Shuffle questions and options ─────────────────────────
    // Seed based on student + exam (reproducible if resumed)
    $seed = $studentId * 100000 + $examId;
    mt_srand($seed);

    // Fetch all question IDs for this exam in order
    $qStmt = $pdo->prepare("SELECT question_id FROM questions WHERE exam_id = :exam_id ORDER BY question_order");
    $qStmt->execute([':exam_id' => $examId]);
    $qIds = $qStmt->fetchAll(PDO::FETCH_COLUMN);
    $questionCount = count($qIds);

    // Create shuffled index array
    $indices = range(0, $questionCount - 1);
    shuffle($indices);   // uses mt_rand seeded above
    $questionOrder = json_encode($indices);

    // For each question, shuffle options
    $optionOrders = [];
    foreach ($qIds as $qId) {
        $optStmt = $pdo->prepare("SELECT option_id FROM options WHERE question_id = :qid ORDER BY option_label");
        $optStmt->execute([':qid' => $qId]);
        $optIds = $optStmt->fetchAll(PDO::FETCH_COLUMN);
        shuffle($optIds);
        $optionOrders[] = $optIds;
    }
    $optionOrdersJson = json_encode($optionOrders);

    // Update the submission row
    $updStmt = $pdo->prepare("UPDATE submissions SET question_order = :qorder, option_orders = :oorder WHERE submission_id = :sid");
    $updStmt->execute([
        ':qorder' => $questionOrder,
        ':oorder' => $optionOrdersJson,
        ':sid'    => $submissionId
    ]);

    mt_srand(); // reset to random

    echo json_encode([
        'success'       => true,
        'submission_id' => (int)$submissionId,
        'resumed'       => false,
        'message'       => 'Exam session started.',
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Could not start exam session.']);
}