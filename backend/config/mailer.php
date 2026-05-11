<?php
/**
 * PHPMailer helper for password reset. Loads backend/.env for SMTP.
 * PHPMailer is required directly so a broken Google client autoload does not block mail.
 */

use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . '/../vendor/phpmailer/phpmailer/src/Exception.php';
require_once __DIR__ . '/../vendor/phpmailer/phpmailer/src/PHPMailer.php';
require_once __DIR__ . '/../vendor/phpmailer/phpmailer/src/SMTP.php';

function examsphere_load_env(): void
{
    static $loaded = false;
    if ($loaded) {
        return;
    }
    $loaded = true;
    $path = __DIR__ . '/../.env';
    if (!is_readable($path)) {
        return;
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        if (!str_contains($line, '=')) {
            continue;
        }
        [$key, $value] = explode('=', $line, 2);
        $key   = trim($key);
        $value = trim($value, " \t\"'");
        if ($key !== '' && getenv($key) === false) {
            putenv("$key=$value");
            $_ENV[$key] = $value;
        }
    }
}

/**
 * @return array{host:string,port:int,user:string,pass:string,from:string,from_name:string,secure:string}
 */
function examsphere_smtp_config(): array
{
    examsphere_load_env();
    $secure = strtolower((string)(getenv('SMTP_SECURE') ?: 'tls'));
    if ($secure !== 'ssl' && $secure !== 'tls') {
        $secure = 'tls';
    }
    return [
        'host'      => (string)(getenv('SMTP_HOST') ?: ''),
        'port'      => (int)(getenv('SMTP_PORT') ?: 587),
        'user'      => (string)(getenv('SMTP_USER') ?: ''),
        'pass'      => (string)(getenv('SMTP_PASS') ?: ''),
        'from'      => (string)(getenv('SMTP_FROM') ?: getenv('SMTP_USER') ?: ''),
        'from_name' => (string)(getenv('SMTP_FROM_NAME') ?: 'ExamSphere'),
        'secure'    => $secure,
    ];
}

/**
 * @return array{ok:bool, detail:string}
 */
function examsphere_send_password_reset_code(string $toEmail, string $code): array
{
    $cfg = examsphere_smtp_config();

    if ($cfg['host'] === '' || $cfg['user'] === '' || $cfg['from'] === '') {
        $msg = 'Missing SMTP_HOST / SMTP_USER / SMTP_FROM in .env, or .env is not readable (e.g. backend/.env under XAMPP).';
        error_log('ExamSphere: ' . $msg);
        return ['ok' => false, 'detail' => $msg];
    }

    $pass = $cfg['pass'];
    if ($pass === '' || str_contains(strtolower($pass), 'your_app')) {
        return ['ok' => false, 'detail' => 'Set a real SMTP_PASS in .env (not the placeholder your_app_password).'];
    }

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = $cfg['host'];
        $mail->SMTPAuth   = true;
        $mail->Username   = $cfg['user'];
        $mail->Password   = $pass;
        $mail->SMTPSecure = $cfg['secure'] === 'ssl' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = $cfg['port'];
        $mail->CharSet    = 'UTF-8';

        if (getenv('SMTP_TLS_INSECURE') === '1') {
            $mail->SMTPOptions = [
                'ssl' => [
                    'verify_peer'       => false,
                    'verify_peer_name'  => false,
                    'allow_self_signed' => true,
                ],
            ];
        }

        $mail->setFrom($cfg['from'], $cfg['from_name']);
        $mail->addAddress($toEmail);

        $mail->isHTML(true);
        $mail->Subject = 'ExamSphere password reset code';
        $mail->Body    = '<p>Your password reset code is:</p><p style="font-size:1.5rem;font-weight:bold;letter-spacing:0.2em;">'
            . htmlspecialchars($code, ENT_QUOTES, 'UTF-8')
            . '</p><p>This code expires in 15 minutes. If you did not request this, ignore this email.</p>';
        $mail->AltBody = "Your ExamSphere password reset code: $code\nValid for 15 minutes.";

        $mail->send();
        return ['ok' => true, 'detail' => ''];
    } catch (Exception $e) {
        $info = $mail->ErrorInfo;
        error_log('ExamSphere PHPMailer: ' . $info);
        return ['ok' => false, 'detail' => $info];
    }
}
