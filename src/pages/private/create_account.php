<?php
    header("Content-type:application/json");

    // Allow requests from web server
    header("Access-Control-Allow-Origin: http://54.87.32.12:80");
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");


    require_once('connect.php');
    require('generate_code.php');

    //Accept preflight OPTIONS request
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

        //Gather user ID from database
        

        // Start the session and prevent session fixation.
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        session_regenerate_id(true);
        
        //Generate Verification Code
        $userId = $conn->lastInsertId();
        $_SESSION["user_id"] = $userId;
        $verificationCode = generateCode($userId);
        $_SESSION["verification_expiration_time"] = time() + 300;
        $_SESSION["verification_code"] = $verificationCode;
        // Initialize session log array if not already set
        $_SESSION["session_log"] = array();
        // Log the account creation action in the session log
        $_SESSION["session_log"][] = json_encode([
            "timestamp" => time(),
            "action" => "account_created"
        ]);



        
        http_response_code(200);
        echo json_encode([
            "success" => true,
            "message" => "Account created successfully.",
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
?>