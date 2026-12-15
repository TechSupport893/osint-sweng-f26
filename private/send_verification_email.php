<?php

use PHPMailer\PHPMailer\PHPMailer;

$documentRoot = $_SERVER['DOCUMENT_ROOT'] ?? null;
if (!$documentRoot) {
    throw new RuntimeException('Unable to locate the application document root.');
}

$autoloadPath = rtrim($documentRoot, DIRECTORY_SEPARATOR)
    . DIRECTORY_SEPARATOR . 'vendor/autoload.php';
if (!is_file($autoloadPath)) {
    throw new RuntimeException('Composer autoloader not found.');
}

require_once $autoloadPath;

function sendVerificationEmail(string $recipient, string $code): void
{
    $mailer = createConfiguredMailer();
    $mailer->Subject = 'Your Domain Recon verification code';
    $mailer->Body = "Your verification code is {$code}. It expires in 5 minutes.";
    $mailer->addAddress($recipient);
    $mailer->send();
}

function sendPasswordResetEmail(string $recipient, string $resetUrl): void
{
    $mailer = createConfiguredMailer();
    $mailer->Subject = 'Reset your Domain Recon password';
    $mailer->Body = "Use this link to reset your password. It expires in 5 minutes:\n\n"
        . $resetUrl
        . "\n\nIf you did not request a password reset, you can ignore this email.";
    $mailer->addAddress($recipient);
    $mailer->send();
}

function createPasswordResetUrl(string $token): string
{
    $baseUrl = rtrim((string) getenv('APP_BASE_URL'), '/');
    $parts = parse_url($baseUrl);
    if (
        !$parts
        || !isset($parts['scheme'], $parts['host'])
        || !in_array(strtolower($parts['scheme']), ['http', 'https'], true)
        || isset($parts['user'])
        || isset($parts['pass'])
        || isset($parts['query'])
        || isset($parts['fragment'])
        || (isset($parts['path']) && $parts['path'] !== '' && $parts['path'] !== '/')
    ) {
        throw new RuntimeException('APP_BASE_URL must be an HTTP(S) origin.');
    }

    $scriptName = $_SERVER['SCRIPT_NAME'] ?? '';
    $suffix = '/src/pages/private/forgot_password.php';
    if (!str_ends_with($scriptName, $suffix)) {
        throw new RuntimeException('Unable to determine the application branch path.');
    }

    $branchPath = substr($scriptName, 0, -strlen($suffix));
    if (
        $branchPath !== ''
        && !preg_match('#^/(?:[A-Za-z0-9._~-]+/)*[A-Za-z0-9._~-]+$#', $branchPath)
    ) {
        throw new RuntimeException('Invalid application branch path.');
    }

    return $baseUrl . $branchPath . '/reset-password#token=' . rawurlencode($token);
}

function createConfiguredMailer(): PHPMailer
{
    $host = getenv('SMTP_HOST');
    $username = getenv('SMTP_USERNAME');
    $password = getenv('SMTP_PASSWORD');
    $from = getenv('SMTP_FROM');

    if (!$host || !$username || !$password || !$from) {
        throw new RuntimeException('SMTP configuration is missing.');
    }

    $encryption = strtolower(getenv('SMTP_ENCRYPTION') ?: 'tls');
    if ($encryption !== 'tls' && $encryption !== 'ssl') {
        throw new RuntimeException('SMTP_ENCRYPTION must be either tls or ssl.');
    }

    $mailer = new PHPMailer(true);
    $mailer->isSMTP();
    $mailer->Host = $host;
    $mailer->SMTPAuth = true;
    $mailer->Username = $username;
    $mailer->Password = $password;
    $mailer->SMTPSecure = $encryption === 'ssl'
        ? PHPMailer::ENCRYPTION_SMTPS
        : PHPMailer::ENCRYPTION_STARTTLS;
    $mailer->Port = (int) (getenv('SMTP_PORT') ?: ($encryption === 'ssl' ? 465 : 587));
    $mailer->CharSet = PHPMailer::CHARSET_UTF8;

    $mailer->setFrom($from, 'Domain Recon');
    return $mailer;
}
