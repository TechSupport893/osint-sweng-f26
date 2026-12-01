<?php

header("Content-Type: application/json");
header("Cache-Control: no-store");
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

try {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Invalid request."
        ]);
        exit;
    }

    $action = $data["action"] ?? "";
    $token = $data["token"] ?? "";
    if (!is_string($token) || !preg_match('/^[a-f0-9]{64}$/D', $token)) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "This reset link is invalid or expired. Request a new one."
        ]);
        exit;
    }

    require_once __DIR__ . '/connect.php';
    $conn = connect();
    $tokenHash = hash('sha256', $token);

    if ($action === "validate") {
        $stmt = $conn->prepare(
            "SELECT user_id
             FROM password_reset_tokens
             WHERE token_hash = :tokenHash AND expires_at > :now
             LIMIT 1"
        );
        $stmt->execute([
            ":tokenHash" => $tokenHash,
            ":now" => time()
        ]);

        if (!$stmt->fetch(PDO::FETCH_ASSOC)) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "This reset link is invalid or expired. Request a new one."
            ]);
            exit;
        }

        echo json_encode([
            "success" => true,
            "message" => "Reset link is valid."
        ]);
        exit;
    }

    if ($action !== "reset") {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Invalid request."
        ]);
        exit;
    }

    $password = $data["password"] ?? null;
    if (
        !is_string($password)
        || strlen($password) < 8
        || strlen($password) > 128
        || !preg_match('/[A-Z]/', $password)
        || !preg_match('/[a-z]/', $password)
        || !preg_match('/[0-9]/', $password)
        || !preg_match('/[^A-Za-z0-9\s]/', $password)
    ) {
        http_response_code(422);
        echo json_encode([
            "success" => false,
            "message" => "Choose a password that meets all the listed requirements."
        ]);
        exit;
    }

    $conn->beginTransaction();
    $stmt = $conn->prepare(
        "SELECT user_id
         FROM password_reset_tokens
         WHERE token_hash = :tokenHash AND expires_at > :now
         LIMIT 1
         FOR UPDATE"
    );
    $stmt->execute([
        ":tokenHash" => $tokenHash,
        ":now" => time()
    ]);
    $resetToken = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$resetToken) {
        $conn->rollBack();
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "This reset link is invalid or expired. Request a new one."
        ]);
        exit;
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare(
        "UPDATE `user` SET `password` = :password WHERE user_id = :userId"
    );
    $stmt->execute([
        ":password" => $passwordHash,
        ":userId" => $resetToken["user_id"]
    ]);

    $stmt = $conn->prepare(
        "DELETE FROM password_reset_tokens WHERE user_id = :userId"
    );
    $stmt->execute([":userId" => $resetToken["user_id"]]);
    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Your password has been reset. You can now sign in."
    ]);
} catch (Throwable $e) {
    if (isset($conn) && $conn instanceof PDO && $conn->inTransaction()) {
        $conn->rollBack();
    }

    error_log("Password reset error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to reset the password right now. Please try again."
    ]);
}
