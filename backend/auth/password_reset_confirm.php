<?php
// Confirm 6-digit code and set a new password.

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/password_reset_lib.php';

examsphere_json_headers();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$data    = json_decode(file_get_contents('php://input'), true);
$email   = strtolower(trim($data['email'] ?? ''));
$code    = preg_replace('/\D/', '', (string)($data['code'] ?? ''));
$pass    = (string)($data['password'] ?? '');
$confirm = (string)($data['confirm_password'] ?? '');

if ($email === '' || !examsphere_validate_ciu_email($email)) {
    echo json_encode(['success' => false, 'message' => 'Use your CIU email address.']);
    exit;
}

if (strlen($code) !== 6) {
    echo json_encode(['success' => false, 'message' => 'Enter the 6-digit code from your email.']);
    exit;
}

if ($pass !== $confirm) {
    echo json_encode(['success' => false, 'message' => 'Passwords do not match.']);
    exit;
}

$policyErr = examsphere_password_policy_ok($pass);
if ($policyErr !== null) {
    echo json_encode(['success' => false, 'message' => $policyErr]);
    exit;
}

$acc = examsphere_lookup_account($conn, $email);
if (!$acc) {
    echo json_encode(['success' => false, 'message' => 'Invalid code or email.']);
    exit;
}

$now = date('Y-m-d H:i:s');
$stmt = $conn->prepare(
    'SELECT code_hash FROM password_resets WHERE email = ? AND expires_at > ? ORDER BY reset_id DESC LIMIT 1'
);
$stmt->bind_param('ss', $email, $now);
$stmt->execute();
$res = $stmt->get_result();
$row = $res ? $res->fetch_assoc() : null;
$stmt->close();

if (!$row || !password_verify($code, $row['code_hash'])) {
    echo json_encode(['success' => false, 'message' => 'Invalid or expired code.']);
    $conn->close();
    exit;
}

$newHash = password_hash($pass, PASSWORD_BCRYPT);
$table   = $acc['table'];
$sql     = "UPDATE $table SET password_hash = ? WHERE email = ?";
$up      = $conn->prepare($sql);
if (!$up) {
    echo json_encode(['success' => false, 'message' => 'Could not update password.']);
    $conn->close();
    exit;
}
$up->bind_param('ss', $newHash, $email);
if (!$up->execute()) {
    echo json_encode(['success' => false, 'message' => 'Could not update password.']);
    $up->close();
    $conn->close();
    exit;
}
$up->close();

$del = $conn->prepare('DELETE FROM password_resets WHERE email = ?');
$del->bind_param('s', $email);
$del->execute();
$del->close();

echo json_encode(['success' => true, 'message' => 'Password updated. You can log in.']);

$conn->close();
