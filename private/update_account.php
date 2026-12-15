<?php

    header("Content-Type: application/json");
    header("Access-Control-Allow-Origin: http://54.87.32.12:80");
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");

    require_once __DIR__ . '/connect.php';
    require_once __DIR__ . '/generate_code.php';
    require_once __DIR__ . '/send_verification_email.php';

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
            "message" => "Please sign in to update account settings."
        ]);
        exit;
    }

    try {
        $data = json_decode(file_get_contents("php://input"), true);
        if (
            !is_array($data)
            || !is_string($data["firstName"] ?? null)
            || !is_string($data["lastName"] ?? null)
            || !is_string($data["email"] ?? null)
        ) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Invalid account settings."
            ]);
            exit;
        }

        $firstName = trim($data["firstName"]);
        $lastName = trim($data["lastName"]);
        $email = trim($data["email"]);
        if (
            $firstName === ""
            || $lastName === ""
            || strlen($firstName) > 100
            || strlen($lastName) > 100
            || !filter_var($email, FILTER_VALIDATE_EMAIL)
            || strlen($email) > 254
        ) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Enter a valid email address, first name, and last name."
            ]);
            exit;
        }

        $conn = connect();
        $userId = $_SESSION["user_id"];
        $stmt = $conn->prepare(
            "SELECT email, is_verified
            FROM `user`
            WHERE user_id = :userId
            LIMIT 1"
        );
        $stmt->execute([":userId" => $userId]);
        $currentUser = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$currentUser) {
            http_response_code(404);
            echo json_encode([
                "success" => false,
                "message" => "Account not found."
            ]);
            exit;
        }

        $currentEmail = $currentUser["email"];
        $emailChanging = strcasecmp($email, $currentEmail) !== 0;
        if ($emailChanging) {
            $stmt = $conn->prepare(
                "SELECT user_id FROM `user` WHERE email = :email LIMIT 1"
            );
            $stmt->execute([":email" => $email]);
            if ($stmt->fetch(PDO::FETCH_ASSOC)) {
                http_response_code(409);
                echo json_encode([
                    "success" => false,
                    "message" => "That email address is already associated with an account."
                ]);
                exit;
            }
        }

        $stmt = $conn->prepare(
            "UPDATE `user`
            SET first_name = :firstName, last_name = :lastName
            WHERE user_id = :userId"
        );
        $stmt->execute([
            ":firstName" => $firstName,
            ":lastName" => $lastName,
            ":userId" => $userId
        ]);

        $userResponse = [
            "user_id" => $userId,
            "first_name" => $firstName,
            "last_name" => $lastName,
            "email" => $currentEmail,
            "is_verified" => $currentUser["is_verified"]
        ];

        if (!$emailChanging) {
            unset(
                $_SESSION["pending_email_change"],
                $_SESSION["email_change_code"],
                $_SESSION["email_change_code_expires_at"],
                $_SESSION["email_change_code_sent_at"],
                $_SESSION["email_change_code_attempts"]
            );

            echo json_encode([
                "success" => true,
                "emailVerificationRequired" => false,
                "message" => "Account settings updated.",
                "user" => $userResponse
            ]);
            exit;
        }

        $pendingEmail = $_SESSION["pending_email_change"] ?? null;
        $lastSentAt = $_SESSION["email_change_code_sent_at"] ?? 0;
        if ($pendingEmail === $email && time() - $lastSentAt < 60) {
            echo json_encode([
                "success" => true,
                "emailVerificationRequired" => true,
                "message" => "A verification code was recently sent. Check the new email address.",
                "user" => $userResponse
            ]);
            exit;
        }

        $code = (string) random_int(100000, 999999);
        $_SESSION["pending_email_change"] = $email;
        $_SESSION["email_change_code"] = $code;
        $_SESSION["email_change_code_expires_at"] = time() + 300;
        $_SESSION["email_change_code_attempts"] = 0;

        try {
            sendVerificationEmail($email, $code);
            $_SESSION["email_change_code_sent_at"] = time();
        } catch (Throwable $mailError) {
            error_log("Email change verification send error: " . $mailError->getMessage());
            http_response_code(500);
            echo json_encode([
                "success" => false,
                "emailVerificationRequired" => true,
                "message" => "Your name changes were saved, but we could not send the verification code. Save again to retry.",
                "user" => $userResponse
            ]);
            exit;
        }

        echo json_encode([
            "success" => true,
            "emailVerificationRequired" => true,
            "message" => "A verification code has been sent to the new email address.",
            "user" => $userResponse
        ]);
    } catch (PDOException $e) {
        error_log("Account settings update error: " . $e->getMessage());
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
                "message" => "Unable to update account settings right now."
            ]);
        }
    } catch (Throwable $e) {
        error_log("Account settings update error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Unable to update account settings right now."
        ]);
}
