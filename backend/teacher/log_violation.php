<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Invalid data.']);
    exit;
}

$submissionId = $data['submission_id'] ?? null;
$studentId    = $data['student_id']    ?? null;
$examId       = $data['exam_id']       ?? null;
$type         = $data['type']         ?? 'unknown';
$count        = $data['count']        ?? 0;

$entry = [
    'timestamp'     => date('Y-m-d H:i:s'),
    'submission_id' => $submissionId,
    'student_id'    => $studentId,
    'exam_id'       => $examId,
    'type'          => $type,
    'count'         => $count,
];

$logDir = __DIR__ . '/logs';
if (!is_dir($logDir)) {
    mkdir($logDir, 0755, true);
}

$logFile = $logDir . '/violations.json';
$existing = [];
if (file_exists($logFile)) {
    $existing = json_decode(file_get_contents($logFile), true) ?? [];
}
$existing[] = $entry;
file_put_contents($logFile, json_encode($existing, JSON_PRETTY_PRINT));

echo json_encode(['success' => true]);