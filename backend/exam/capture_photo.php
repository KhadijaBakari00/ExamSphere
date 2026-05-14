<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$submissionId = (int)($data['submission_id'] ?? 0);
$imageData    = $data['image'] ?? '';

if (!$submissionId || !$imageData) {
    echo json_encode(['success' => false, 'message' => 'Missing data.']);
    exit;
}

// Decode base64 image (remove the data:image/jpeg;base64, prefix)
$imageData = str_replace('data:image/jpeg;base64,', '', $imageData);
$imageData = str_replace(' ', '+', $imageData);
$decoded    = base64_decode($imageData);

$uploadDir = __DIR__ . '/../uploads/photos/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$filename = $submissionId . '_' . ($data['stage'] ?? 'photo') . '_' . time() . '.jpg';
$path     = $uploadDir . $filename;

if (file_put_contents($path, $decoded) === false) {
    echo json_encode(['success' => false, 'message' => 'Failed to save image file.']);
    exit;
}

// Store in DB - using relative path or just filename might be better, but keeping consistency
$dbPath = 'uploads/photos/' . $filename; 

$stmt = $conn->prepare("INSERT INTO exam_photos (submission_id, photo_path, captured_at) VALUES (?, ?, NOW())");
$stmt->bind_param('is', $submissionId, $dbPath);
$success = $stmt->execute();

if (!$success) {
    echo json_encode(['success' => false, 'message' => 'Database insert failed: ' . $stmt->error]);
} else {
    echo json_encode(['success' => true]);
}
$stmt->close();
$conn->close();