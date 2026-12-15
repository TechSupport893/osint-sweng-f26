<?php
    require_once __DIR__ . '/connect.php';
    require_once __DIR__ . '/send_verification_email.php';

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
        $email = is_array($data) ? trim($data["email"] ?? "") : "";

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Enter a valid email address."
            ]);
            exit;
        }

        $conn = connect();
        $stmt = $conn->prepare(
            "SELECT user_id, email
            FROM `user`
            WHERE email = :email
            LIMIT 1"
        );
        $stmt->execute([":email" => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user) {
            $token = bin2hex(random_bytes(32));
            $tokenHash = hash('sha256', $token);
            $expiresAt = time() + 300;

            $conn->beginTransaction();
            $stmt = $conn->prepare(
                "DELETE FROM password_reset_tokens WHERE user_id = :userId"
            );
            $stmt->execute([":userId" => $user["user_id"]]);

            $stmt = $conn->prepare(
                "INSERT INTO password_reset_tokens (token_hash, user_id, expires_at)
                VALUES (:tokenHash, :userId, :expiresAt)"
            );
            $stmt->execute([
                ":tokenHash" => $tokenHash,
                ":userId" => $user["user_id"],
                ":expiresAt" => $expiresAt
            ]);
            $conn->commit();

            try {
                sendPasswordResetEmail($user["email"], createPasswordResetUrl($token));
            } catch (Throwable $mailError) {
                error_log("Password reset email error: " . $mailError->getMessage());

                try {
                    $stmt = $conn->prepare(
                        "DELETE FROM password_reset_tokens WHERE token_hash = :tokenHash"
                    );
                    $stmt->execute([":tokenHash" => $tokenHash]);
                } catch (Throwable $cleanupError) {
                    error_log("Password reset token cleanup error: " . $cleanupError->getMessage());
                }
            }
        }

        echo json_encode([
            "success" => true,
            "message" => "If an account exists with this email address, further instructions have been sent."
        ]);
    } catch (Throwable $e) {
        error_log("Password reset request error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Unable to process the password reset request right now."
        ]);
    }
?>