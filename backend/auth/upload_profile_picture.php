<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../config/profile_picture.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$data   = json_decode(file_get_contents('php://input'), true);
$role   = strtolower(trim((string)($data['role'] ?? '')));
$userId = (int)($data['user_id'] ?? 0);
$action = strtolower(trim((string)($data['action'] ?? 'upload')));
$image  = (string)($data['image'] ?? '');

if ($role === '' || $userId <= 0) {
    echo json_encode(['success' => false, 'message' => 'Missing role or user_id.']);
    exit;
}

if ($action === 'delete') {
    $result = examsphere_delete_profile_picture($conn, $role, $userId);
    if (!$result['ok']) {
        echo json_encode(['success' => false, 'message' => $result['message']]);
        $conn->close();
        exit;
    }
    echo json_encode([
        'success'             => true,
        'message'             => $result['message'],
        'profile_picture_url' => null,
    ]);
    $conn->close();
    exit;
}

if ($image === '') {
    echo json_encode(['success' => false, 'message' => 'Missing image.']);
    exit;
}

$result = examsphere_save_profile_picture($conn, $role, $userId, $image);

if (!$result['ok']) {
    echo json_encode(['success' => false, 'message' => $result['message']]);
    $conn->close();
    exit;
}

echo json_encode([
    'success'              => true,
    'message'              => $result['message'],
    'profile_picture_url'  => $result['url'],
    'profile_picture_path' => $result['db_path'],
]);

$conn->close();
