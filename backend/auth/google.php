<?php
require '../vendor/autoload.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);

// Check if token was actually sent
if (!isset($input['token'])) {
    echo json_encode(['success' => false, 'message' => 'No token provided']);
    exit();
}

$token = $input['token'];

$client = new Google_Client(['client_id' => '21150760737-8mtbr1rd3cmfrs5afthh3tv4qe5svl9k.apps.googleusercontent.com']);
$payload = $client->verifyIdToken($token);

if ($payload) {
    $googleId = $payload['sub'];
    $email    = $payload['email'];
    $name     = $payload['name'];
    $picture  = $payload['picture'];

    echo json_encode([
        'success' => true,
        'token'   => bin2hex(random_bytes(32)),
        'user'    => ['name' => $name, 'email' => $email]
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid token']);
}