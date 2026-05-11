<?php
// Request a 6-digit reset code sent to CIU email via SMTP.

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/password_reset_lib.php';
require_once __DIR__ . '/../config/mailer.php';

examsphere_json_headers();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

$data  = json_decode(file_get_contents('php://input'), true);
$email = strtolower(trim($data['email'] ?? ''));

if ($email === '' || !examsphere_validate_ciu_email($email)) {
    echo json_encode(['success' => false, 'message' => 'Use your CIU email address.']);
    exit;
}

const RESET_COOLDOWN_SEC = 60;
const MAX_REQUESTS_PER_HOUR = 5;
const CODE_TTL_MIN = 15;

$acc = examsphere_lookup_account($conn, $email);
if (!$acc) {
    echo json_encode([
        'success' => true,
        'message' => 'If an account exists for this email, a reset code has been sent.',
    ]);
    exit;
}
$user_role = $acc['role'];

$now = time();

$stmt = $conn->prepare(
    'SELECT created_at FROM password_resets WHERE email = ? ORDER BY reset_id DESC LIMIT 1'
);
$stmt->bind_param('s', $email);
$stmt->execute();
$res = $stmt->get_result();
if ($res && $row = $res->fetch_assoc()) {
    $last = strtotime($row['created_at']);
    if ($last && ($now - $last) < RESET_COOLDOWN_SEC) {
        echo json_encode([
            'success' => false,
            'message' => 'Please wait about a minute before requesting another code. If no email arrived, check SMTP settings in backend/.env (XAMPP).',
        ]);
        $stmt->close();
        $conn->close();
        exit;
    }
}
$stmt->close();

$since = date('Y-m-d H:i:s', $now - 3600);
$stmt = $conn->prepare(
    'SELECT COUNT(*) AS c FROM password_resets WHERE email = ? AND created_at >= ?'
);
$stmt->bind_param('ss', $email, $since);
$stmt->execute();
$cnt = 0;
if ($res = $stmt->get_result()) {
    $row = $res->fetch_assoc();
    $cnt = (int)($row['c'] ?? 0);
}
$stmt->close();

if ($cnt >= MAX_REQUESTS_PER_HOUR) {
    echo json_encode([
        'success' => false,
        'message' => 'Too many reset requests. Try again later.',
    ]);
    $conn->close();
    exit;
}

$code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
$hash = password_hash($code, PASSWORD_BCRYPT);
$exp  = date('Y-m-d H:i:s', $now + CODE_TTL_MIN * 60);

// Send email first; write DB only after success (avoids rate-limit row when SMTP fails).
$send = examsphere_send_password_reset_code($email, $code);

if (!$send['ok']) {
    examsphere_load_env();
    $debug = getenv('SMTP_DEBUG') === '1';
    $msg   = 'Could not send email. Check SMTP in backend/.env (Zimbra often needs port 465 and SMTP_SECURE=ssl).';
    if ($debug && $send['detail'] !== '') {
        $msg .= ' Детали: ' . $send['detail'];
    }
    echo json_encode(['success' => false, 'message' => $msg]);
    $conn->close();
    exit;
}

$del = $conn->prepare('DELETE FROM password_resets WHERE email = ?');
$del->bind_param('s', $email);
$del->execute();
$del->close();

$ins = $conn->prepare(
    'INSERT INTO password_resets (email, user_role, code_hash, expires_at) VALUES (?, ?, ?, ?)'
);
$ins->bind_param('ssss', $email, $user_role, $hash, $exp);
$ins->execute();
$ins->close();

echo json_encode([
    'success' => true,
    'message' => 'If an account exists for this email, a reset code has been sent.',
]);

$conn->close();
