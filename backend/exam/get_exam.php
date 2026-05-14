<?php
// backend/exam/get_exam.php
// Returns exam metadata. If include_questions=1, also returns questions + options.
// If submission_id is provided and shuffle data exists, questions and options are reordered.

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

// ── DB ────────────────────────────────────────────────────────
$host = 'localhost'; $db = 'exam_platform'; $user = 'root'; $pass = ''; $charset = 'utf8mb4';
try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=$charset", $user, $pass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
    exit;
}

// ── Params ────────────────────────────────────────────────────
$examId            = isset($_GET['exam_id'])            ? (int)$_GET['exam_id']   : 0;
$includeQuestions  = isset($_GET['include_questions'])   && $_GET['include_questions'] == '1';
$submissionId      = isset($_GET['submission_id'])       ? (int)$_GET['submission_id'] : 0;   // ← NEW

if (!$examId) {
    echo json_encode(['success' => false, 'message' => 'exam_id is required.']);
    exit;
}

// ── Fetch exam ────────────────────────────────────────────────
$stmt = $pdo->prepare("
    SELECT e.*, t.first_name AS teacher_first, t.last_name AS teacher_last,
           (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.exam_id) AS question_count
    FROM exams e
    JOIN teachers t ON e.teacher_id = t.teacher_id
    WHERE e.exam_id = :exam_id
");
$stmt->execute([':exam_id' => $examId]);
$exam = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$exam) {
    echo json_encode(['success' => false, 'message' => 'Exam not found.']);
    exit;
}

// ── Optionally fetch questions + options ──────────────────────
$questions = [];
if ($includeQuestions) {
    $qStmt = $pdo->prepare("
        SELECT * FROM questions
        WHERE exam_id = :exam_id
        ORDER BY question_order ASC
    ");
    $qStmt->execute([':exam_id' => $examId]);
    $rawQuestions = $qStmt->fetchAll(PDO::FETCH_ASSOC);

    // ── If submission_id provided, try to reorder per student shuffle ──
    $shuffled = false;
    $oOrders  = [];   // option orders array, indexed by question position

    if ($submissionId) {
        $subStmt = $pdo->prepare("SELECT question_order, option_orders FROM submissions WHERE submission_id = :sid");
        $subStmt->execute([':sid' => $submissionId]);
        $sub = $subStmt->fetch(PDO::FETCH_ASSOC);

        if ($sub && $sub['question_order']) {
            $qOrder = json_decode($sub['question_order']);           // array of original indices
            $oOrders = json_decode($sub['option_orders'], true);     // array of arrays of option_ids

            // Reorder questions
            $orderedQuestions = [];
            foreach ($qOrder as $idx) {
                if (isset($rawQuestions[$idx])) {
                    $orderedQuestions[] = $rawQuestions[$idx];
                }
            }
            $rawQuestions = $orderedQuestions;
            $shuffled = true;
        }
    }

    // Build options for each question
    foreach ($rawQuestions as $i => $q) {
        $oStmt = $pdo->prepare("
            SELECT option_id, option_label, option_text
            FROM options
            WHERE question_id = :question_id
            ORDER BY option_label ASC
        ");
        $oStmt->execute([':question_id' => $q['question_id']]);
        $q['options'] = $oStmt->fetchAll(PDO::FETCH_ASSOC);

        // Reorder options if shuffle data exists for this question
        if ($shuffled && isset($oOrders[$i])) {
            $optMap = [];
            foreach ($q['options'] as $opt) {
                $optMap[$opt['option_id']] = $opt;
            }
            $orderedOpts = [];
            foreach ($oOrders[$i] as $oid) {
                if (isset($optMap[$oid])) {
                    $orderedOpts[] = $optMap[$oid];
                }
            }
            if (count($orderedOpts) === count($q['options'])) {
                $q['options'] = $orderedOpts;
            }
        }

        $questions[] = $q;
    }
}

echo json_encode([
    'success'   => true,
    'exam'      => $exam,        // includes passing_grade now
    'questions' => $questions,
]);