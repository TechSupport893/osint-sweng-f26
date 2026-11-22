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
    $mailer->addAddress($recipient);
    $mailer->Subject = 'Your Domain Recon verification code';
    $mailer->Body = "Your verification code is {$code}. It expires in 5 minutes.";
    $mailer->send();
}
