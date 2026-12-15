<?php
    header("Content-type:application/json");

    // Allow requests from web server
    header("Access-Control-Allow-Origin: http://54.87.32.12:80");
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");


    require_once __DIR__ . '/connect.php';
    require_once __DIR__ . '/generate_code.php';
    $accountCreated = false;

    // Accept preflight OPTIONS request
    if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
        http_response_code(200);
        exit;
    }
    try {
        $conn = connect();
        // Take the input of the CreateAccountForm.jsx form
        $data = json_decode(file_get_contents("php://input"), true);

        $firstName = trim($data["firstName"] ?? "");
        $lastName = trim($data["lastName"] ?? "");
        $email = trim($data["email"] ?? "");
        $password = $data["password"] ?? "";

        // Check if fields are valid again
        if (!$firstName || !$lastName || !$email || !$password) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "All fields are required."
            ]);
            exit;
        }

        // Sanitize and check if email is valid
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Invalid email address."
            ]);
            exit;
        }

        // Hash password before storing it
        $passwordHash = password_hash($password, PASSWORD_DEFAULT);

        // SQL statement for insertion
        $sql = "INSERT INTO user
            (first_name, last_name, email, password, is_verified)
            VALUES (:firstName, :lastName, :email, :passwordHash, 0)";

        $stmt = $conn->prepare($sql);

        // USE BIND PARAMS

        $stmt->execute([
            ":firstName" => $firstName,
            ":lastName" => $lastName,
            ":email" => $email,
            ":passwordHash" => $passwordHash
        ]);
        $accountCreated = true;

        // Gather user ID from database
        $userId = $conn->lastInsertId();
        // Start the session and prevent session fixation.
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        session_regenerate_id(true);
        
        // Generate Verification Code
        $_SESSION["user_id"] = $userId;
        $passcode = generateCode($userId);

        require_once __DIR__ . '/send_verification_email.php';
        sendVerificationEmail($email, (string) $passcode);
        $_SESSION["verification_email_sent_at"] = time();

        http_response_code(200);
        echo json_encode([
            "success" => true,
            "message" => "Account created successfully. Check your email for the verification code.",
        ]);
        

    }
    catch(PDOException $e){
        if ($e->getCode() === "23000") {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "An account with this email already exists."
        ]);
        } else {
            http_response_code(500);
            echo json_encode([
                "success" => false,
                "message" => "Database error."
            ]);
        }
    }
    catch(Throwable $e) {
        error_log("Account creation or verification email error: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "accountCreated" => $accountCreated,
            "message" => "Account created, but the verification email could not be sent. Use Resend Code to try again."
        ]);
    }
?>