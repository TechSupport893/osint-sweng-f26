<?php

    require_once __DIR__ . '/connect.php';

    header("Content-type:application/json");

    // Allow requests from web server
    header("Access-Control-Allow-Origin: http://54.87.32.12:80");
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");

    // Start the session and prevent session fixation.
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    session_regenerate_id(true);

    //Accept preflight OPTIONS request
    if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
        http_response_code(200);
        exit;
    }


    //Accept only POST or OPTIONS requests
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        http_response_code(405);

        echo json_encode([
            "error" => "Method not allowed"
        ]);

        exit;
    }

    try {
        //Retrieve the verification code from the axios POST request
        $data = json_decode(file_get_contents("php://input"), true);
        $code = $data['code'] ?? null;
        $codeToCompare = $_SESSION["verification_code"] ?? null;

        if (
            !is_string($code)
            || !preg_match('/^\d{6}$/', $code)
            || $codeToCompare === null
            || empty($_SESSION["user_id"])
        ) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Invalid or missing verification code."
            ]);
            exit;
        }

        $conn = connect();

        if (time() > ($_SESSION["verification_expiration_time"] ?? 0)) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Verification code has expired."
            ]);
            exit;
        }

        //Compare codes
        if ((string) $code !== (string) $codeToCompare) {
            http_response_code(401);
            echo json_encode([
                "success" => false,
                "message"=> "Invalid code entered. Please try again."
            ]);
        } else {
            $userId = $_SESSION["user_id"]; 
            // Update user as verified in the database
            $sql = "UPDATE `user` 
                    SET is_verified = 1 
                    WHERE user_id = :userId";
            $stmt = $conn->prepare($sql);
            $stmt->execute(['userId' => $userId]);

            // Clear session variables
            unset($_SESSION["verification_code"]);
            unset($_SESSION["verification_expiration_time"]);
            unset($_SESSION["verification_email_sent_at"]);
            unset($_SESSION["user_id"]);
            http_response_code(200);
            echo json_encode([
                "success"=> true,
                "message"=> "Account successfully validated."
            ]);
        }
        
    } catch (Throwable $e) {
        error_log("Email verification error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message"=> "An error occurred while verifying your email."
        ]);
    }

?>