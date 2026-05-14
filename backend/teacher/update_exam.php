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

$examId       = (int)($data['exam_id'] ?? 0);
$teacherId    = (int)($data['teacher_id'] ?? 0);
$title        = trim($data['title']        ?? '');
$description  = trim($data['description']  ?? '');
$subject      = trim($data['subject']      ?? '');
$examPassword = trim($data['exam_password'] ?? '');
$startTime    = trim($data['start_time']   ?? '');
$endTime      = trim($data['end_time']     ?? '');
$duration     = (int)($data['duration_minutes'] ?? 60);
$passingGrade = floatval($data['passing_grade'] ?? 50);
$questions    = $data['questions'] ?? [];

if (!$examId || !$teacherId || !$title || !$subject || !$startTime || !$endTime || !$examPassword) {
    echo json_encode(['success' => false, 'message' => 'Required fields missing.']);
    exit;
}

// Verify ownership
$check = $conn->prepare("SELECT exam_id FROM exams WHERE exam_id = ? AND teacher_id = ?");
$check->bind_param('ii', $examId, $teacherId);
$check->execute();
$check->store_result();
if ($check->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Not found or not authorised.']); exit;
}
$check->close();

$conn->begin_transaction();
try {
    // Update exam details
    $stmt = $conn->prepare("
        UPDATE exams 
        SET title = ?, description = ?, subject = ?, exam_password = ?,
            start_time = ?, end_time = ?, duration_minutes = ?, passing_grade = ?
        WHERE exam_id = ?
    ");
    $stmt->bind_param('ssssssidi', $title, $description, $subject,
                      $examPassword, $startTime, $endTime, $duration, $passingGrade, $examId);
    $stmt->execute();
    $stmt->close();

    // ── TRULY NON-DESTRUCTIVE SYNC (Questions & Options) ─────
    $currentQRes = $conn->query("SELECT question_id FROM questions WHERE exam_id = $examId");
    $existingQIds = [];
    while($r = $currentQRes->fetch_assoc()) $existingQIds[] = (int)$r['question_id'];

    $incomingQIds = [];
    foreach ($questions as $q) {
        $qId     = (int)($q['question_id'] ?? 0);
        $qText   = trim($q['question_text'] ?? '');
        $order   = (int)($q['question_order'] ?? 1);
        $points  = (int)($q['points'] ?? 5);
        $diff    = in_array($q['difficulty'] ?? 'medium', ['easy','medium','hard']) ? $q['difficulty'] : 'medium';
        $options = $q['options'] ?? [];

        if ($qId > 0 && in_array($qId, $existingQIds)) {
            // Update existing question
            $uStmt = $conn->prepare("UPDATE questions SET question_text=?, question_order=?, points=?, difficulty=? WHERE question_id=?");
            $uStmt->bind_param('siisi', $qText, $order, $points, $diff, $qId);
            $uStmt->execute();
            $incomingQIds[] = $qId;
        } else {
            // Insert new question
            $iStmt = $conn->prepare("INSERT INTO questions (exam_id, question_text, question_order, points, difficulty) VALUES (?, ?, ?, ?, ?)");
            $iStmt->bind_param('isiis', $examId, $qText, $order, $points, $diff);
            $iStmt->execute();
            $qId = $conn->insert_id;
            $incomingQIds[] = $qId;
        }

        // ── Sync Options for this Question ──────────────────
        $currentOptRes = $conn->query("SELECT option_id FROM options WHERE question_id = $qId");
        $existingOptIds = [];
        while($r = $currentOptRes->fetch_assoc()) $existingOptIds[] = (int)$r['option_id'];

        $incomingOptIds = [];
        $labels = ['A','B','C','D','E','F','G','H'];
        
        foreach ($options as $idx => $opt) {
            $optId     = (int)($opt['option_id'] ?? 0);
            $label     = $labels[$idx] ?? chr(65 + $idx);
            $optText   = trim($opt['text'] ?? $opt['option_text'] ?? '');
            $isCorrect = !empty($opt['is_correct']) ? 1 : 0;

            if ($optId > 0 && in_array($optId, $existingOptIds)) {
                // Update existing option
                $uoStmt = $conn->prepare("UPDATE options SET option_label=?, option_text=?, is_correct=? WHERE option_id=?");
                $uoStmt->bind_param('ssii', $label, $optText, $isCorrect, $optId);
                $uoStmt->execute();
                $incomingOptIds[] = $optId;
            } else {
                // Insert new option
                $ioStmt = $conn->prepare("INSERT INTO options (question_id, option_label, option_text, is_correct) VALUES (?, ?, ?, ?)");
                $ioStmt->bind_param('issi', $qId, $label, $optText, $isCorrect);
                $ioStmt->execute();
                $incomingOptIds[] = $conn->insert_id;
            }
        }

        // Cleanup: Remove options not in incoming list
        $optsToDelete = array_diff($existingOptIds, $incomingOptIds);
        if (!empty($optsToDelete)) {
            $optIdsStr = implode(',', $optsToDelete);
            // Note: This will still fail if student answers refer to these specific deleted options.
            // In a mature system, we'd never delete, only archive.
            $conn->query("DELETE FROM options WHERE option_id IN ($optIdsStr)");
        }
    }

    // Cleanup: Remove questions not in incoming list
    $qsToDelete = array_diff($existingQIds, $incomingQIds);
    if (!empty($qsToDelete)) {
        $qIdsStr = implode(',', $qsToDelete);
        $conn->query("DELETE FROM questions WHERE question_id IN ($qIdsStr)");
    }

    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Exam updated successfully.']);
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
$conn->close();
?>