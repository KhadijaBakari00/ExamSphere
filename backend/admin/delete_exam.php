<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$examId = (int)($data['exam_id'] ?? 0);
if (!$examId) { echo json_encode(['success'=>false]); exit; }

$stmt = $conn->prepare("DELETE FROM exams WHERE exam_id = ?");
$stmt->bind_param('i', $examId);
echo json_encode(['success' => $stmt->execute()]);