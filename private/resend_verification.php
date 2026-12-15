<?php

header("Content-type:application/json");
header("Access-Control-Allow-Origin: http://54.87.32.12:80");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);
    exit;
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

try {
    $userId = $_SESSION["user_id"] ?? null;
    if (!$userId) {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "Please create an account before requesting a verification code."
        ]);
        exit;
    }

    $lastSentAt = $_SESSION["verification_email_sent_at"] ?? 0;
    if (time() - $lastSentAt < 60) {
        http_response_code(429);
        echo json_encode([
            "success" => false,
            "message" => "Please wait a minute before requesting another code."
        ]);
        exit;
    }

    require_once __DIR__ . '/connect.php';
    require_once __DIR__ . '/generate_code.php';
    require_once __DIR__ . '/send_verification_email.php';

    $conn = connect();
    $stmt = $conn->prepare(
        "SELECT email, is_verified FROM `user` WHERE user_id = :userId LIMIT 1"
    );
    $stmt->execute([":userId" => $userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "The account could not be found. Please create an account again."
        ]);
        exit;
    }

    if ((int) $user["is_verified"] === 1) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "This email address is already verified."
        ]);
        exit;
    }

    $code = generateCode($userId);
    sendVerificationEmail($user["email"], (string) $code);
    $_SESSION["verification_email_sent_at"] = time();

    echo json_encode([
        "success" => true,
        "message" => "A new verification code has been sent to your email."
    ]);
} catch (Throwable $e) {
    error_log("Verification email resend error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to send a verification email right now. Please try again later."
    ]);
}
