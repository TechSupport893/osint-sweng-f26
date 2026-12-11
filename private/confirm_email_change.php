<?php
    header("Content-Type: application/json");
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

    if (empty($_SESSION["user_id"])) {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "Please sign in to verify the new email address."
        ]);
        exit;
    }

    try {
        $data = json_decode(file_get_contents("php://input"), true);
        $code = is_array($data) ? ($data["code"] ?? null) : null;
        $expectedCode = $_SESSION["email_change_code"] ?? null;
        $expiresAt = $_SESSION["email_change_code_expires_at"] ?? 0;
        $pendingEmail = $_SESSION["pending_email_change"] ?? null;

        if (
            !is_string($code)
            || !preg_match('/^\d{6}$/D', $code)
            || !is_string($expectedCode)
            || !is_string($pendingEmail)
            || $pendingEmail === ""
        ) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Invalid or missing email verification code."
            ]);
            exit;
        }

        if (time() > $expiresAt) {
            unset(
                $_SESSION["email_change_code"],
                $_SESSION["email_change_code_expires_at"],
                $_SESSION["email_change_code_attempts"]
            );
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "The verification code expired. Save your settings to request a new one."
            ]);
            exit;
        }

        $attempts = $_SESSION["email_change_code_attempts"] ?? 0;
        if ($attempts >= 5) {
            http_response_code(429);
            echo json_encode([
                "success" => false,
                "message" => "Too many incorrect codes. Save your settings to request a new code."
            ]);
            exit;
        }

        if (!hash_equals($expectedCode, $code)) {
            $_SESSION["email_change_code_attempts"] = $attempts + 1;
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Incorrect verification code."
            ]);
            exit;
        }

        require_once __DIR__ . '/connect.php';
        $conn = connect();
        $userId = $_SESSION["user_id"];

        $stmt = $conn->prepare(
            "SELECT user_id FROM `user`
            WHERE email = :email AND user_id <> :userId
            LIMIT 1"
        );
        $stmt->execute([
            ":email" => $pendingEmail,
            ":userId" => $userId
        ]);
        if ($stmt->fetch(PDO::FETCH_ASSOC)) {
            http_response_code(409);
            echo json_encode([
                "success" => false,
                "message" => "That email address is already associated with an account."
            ]);
            exit;
        }

        $stmt = $conn->prepare(
            "UPDATE `user`
            SET email = :email, is_verified = 1
            WHERE user_id = :userId"
        );
        $stmt->execute([
            ":email" => $pendingEmail,
            ":userId" => $userId
        ]);

        $stmt = $conn->prepare(
            "SELECT user_id, first_name, last_name, email, is_verified
            FROM `user`
            WHERE user_id = :userId
            LIMIT 1"
        );
        $stmt->execute([":userId" => $userId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$user) {
            throw new RuntimeException("Updated account could not be reloaded.");
        }

        unset(
            $_SESSION["pending_email_change"],
            $_SESSION["email_change_code"],
            $_SESSION["email_change_code_expires_at"],
            $_SESSION["email_change_code_sent_at"],
            $_SESSION["email_change_code_attempts"]
        );

        echo json_encode([
            "success" => true,
            "message" => "Your new email address has been verified.",
            "user" => $user
        ]);
    } catch (PDOException $e) {
        error_log("Email change verification error: " . $e->getMessage());
        if ($e->getCode() === "23000") {
            http_response_code(409);
            echo json_encode([
                "success" => false,
                "message" => "That email address is already associated with an account."
            ]);
        } else {
            http_response_code(500);
            echo json_encode([
                "success" => false,
                "message" => "Unable to verify the new email address right now."
            ]);
        }
    } catch (Throwable $e) {
        error_log("Email change verification error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Unable to verify the new email address right now."
        ]);
    }
?>