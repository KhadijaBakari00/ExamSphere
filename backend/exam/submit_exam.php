<?php
// backend/exam/submit_exam.php
// Saves student answers, auto-grades by comparing to correct options,
// calculates total score and percentage, marks submission as complete.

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
$body         = json_decode(file_get_contents('php://input'), true);
$submissionId = isset($body['submission_id']) ? (int)$body['submission_id'] : 0;
$studentId    = isset($body['student_id'])    ? (int)$body['student_id']    : 0;
$examId       = isset($body['exam_id'])       ? (int)$body['exam_id']       : 0;
$answers      = isset($body['answers'])       ? $body['answers']            : [];

if (!$submissionId || !$studentId || !$examId) {
    echo json_encode(['success' => false, 'message' => 'Missing required fields.']); exit;
}

// ── Verify submission belongs to this student ─────────────────
$stmt = $pdo->prepare("
    SELECT submission_id, is_submitted FROM submissions
    WHERE submission_id = :submission_id AND student_id = :student_id AND exam_id = :exam_id
");
$stmt->execute([
    ':submission_id' => $submissionId,
    ':student_id'    => $studentId,
    ':exam_id'       => $examId,
]);
$submission = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$submission) {
    echo json_encode(['success' => false, 'message' => 'Submission not found.']); exit;
}
if ($submission['is_submitted']) {
    echo json_encode(['success' => false, 'message' => 'This exam has already been submitted.']); exit;
}

// ── Load correct answers + points for all questions ───────────
$qStmt = $pdo->prepare("
    SELECT q.question_id, q.points,
           o.option_id AS correct_option_id
    FROM questions q
    JOIN options o ON o.question_id = q.question_id AND o.is_correct = TRUE
    WHERE q.exam_id = :exam_id
");
$qStmt->execute([':exam_id' => $examId]);
$correctMap = []; // question_id => [ 'correct_option_id', 'points' ]
$totalPoints = 0;
foreach ($qStmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
    $correctMap[$row['question_id']] = [
        'correct_option_id' => (int)$row['correct_option_id'],
        'points'            => (int)$row['points'],
    ];
    $totalPoints += (int)$row['points'];
}

// ── Grade answers + insert rows ───────────────────────────────
try {
    $pdo->beginTransaction();

    $insertAnswer = $pdo->prepare("
        INSERT INTO answers (submission_id, question_id, selected_option_id, is_correct)
        VALUES (:submission_id, :question_id, :selected_option_id, :is_correct)
    ");

    $earnedScore = 0;

    foreach ($answers as $ans) {
        $questionId       = (int)($ans['question_id']        ?? 0);
        $selectedOptionId = (int)($ans['selected_option_id'] ?? 0);

        if (!$questionId) continue;
        if (!$selectedOptionId) continue; // Skip unanswered questions when auto-submitting

        // Compare selected option against correct option
        $isCorrect = 0;
        if (isset($correctMap[$questionId]) && $selectedOptionId === $correctMap[$questionId]['correct_option_id']) {
            $isCorrect    = 1;
            $earnedScore += $correctMap[$questionId]['points'];
        }

        $insertAnswer->execute([
            ':submission_id'     => $submissionId,
            ':question_id'       => $questionId,
            ':selected_option_id'=> $selectedOptionId,
            ':is_correct'        => $isCorrect,
        ]);
    }

    // ── Mark submission complete ──────────────────────────────
    $updateStmt = $pdo->prepare("
        UPDATE submissions
        SET total_score  = :score,
            is_submitted = TRUE,
            submitted_at = NOW()
        WHERE submission_id = :submission_id
    ");
    $updateStmt->execute([
        ':score'         => $earnedScore,
        ':submission_id' => $submissionId,
    ]);

    $pdo->commit();

    $percentage = $totalPoints > 0 ? round(($earnedScore / $totalPoints) * 100, 1) : 0;

    echo json_encode([
        'success'      => true,
        'score'        => $earnedScore,
        'total_points' => $totalPoints,
        'percentage'   => $percentage,
        'message'      => 'Exam submitted successfully.',
    ]);

} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to save submission.']);
}