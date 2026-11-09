<?php
    header("Content-type:application/json");

    require_once('connect.php');
    require('generate_code.php');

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

        // Start the session and prevent session fixation.
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        
        //Generate Verification Code
        $testCode = generateCode($user["user_id"]);

        echo json_encode([
            "success" => true,
            "message" => "Account created successfully."
        ]);



        

        session_regenerate_id(true);
        $_SESSION["user_id"] = $user["user_id"];
        $_SESSION["last_active"] = time();
        $_SESSION["test_code_debug"] = $testCode;

        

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