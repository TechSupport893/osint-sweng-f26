<?php
    header("Content-Type: application/json");

    require_once __DIR__ . "/connect.php";
    require_once ('generate_code.php');

    try {
        // Read the JSON sent by React.
        $data = json_decode(file_get_contents("php://input"), true);

        if (!is_array($data)) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Invalid request."
            ]);
            exit;
        }

        $email = trim($data["email"] ?? "");
        $password = $data["password"] ?? "";
        $rememberMe = ($data["rememberMe"] ?? false) === true;

        // Validate required fields.
        if ($email === "" || $password === "") {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Email and password are required."
            ]);
            exit;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Please enter a valid email address."
            ]);
            exit;
        }

        // Connect to the database.
        $conn = connect();

        // Find the account associated with this email.
        $sql = "SELECT user_id, first_name, last_name, email, `password`, is_verified
                    FROM `user`
                    WHERE email = ?
                    LIMIT 1";

        $stmt = $conn->prepare($sql);
        $stmt->execute([$email]);

        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        // Check whether the account exists and the password matches.
        if (!$user || !password_verify($password, $user["password"])) {
            http_response_code(401);
            echo json_encode([
                "success" => false,
                "message" => "Email or password is incorrect."
            ]);
            exit;
        }

        // Determine the current application branch.
        $scriptPath = $_SERVER["SCRIPT_NAME"];
        $branch = explode("/", trim($scriptPath, "/"))[0] ?? "";

        $cookiePath = $branch !== ""
            ? "/" . $branch . "/"
            : "/";

        // Configure the session cookie BEFORE starting the session.
        session_set_cookie_params([
            "lifetime" => $rememberMe ? 2592000 : 0,
            "path" => $cookiePath,
            "secure" => !empty($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off",
            "httponly" => true,
            "samesite" => "Lax"
        ]);

        // Start the session.
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        // Prevent session fixation.
        session_regenerate_id(true);

        // Store the user's ID in the session.
        $_SESSION["user_id"] = $user["user_id"];
        // Initialize session log array if not already set
        if (!isset($_SESSION["session_log"])) {
            $_SESSION["session_log"] = array([
                "timestamp" => time(),
                "action" => "user login"
            ]);
        } else {
            // Log the login action in the session log
            $_SESSION["session_log"][] = [
                "timestamp" => time(),
                "action" => "user login"
            ];
        }
        $_SESSION["last_active"] = time();
        $_SESSION["session_start"] = time();
        $_SESSION["duration"] = 0; // Initialize session duration to 0
        
        if (!$user["is_verified"]) {
            $passcode = generateCode( $user["user_id"]);
            // Include generated passcode in session
            $_SESSION["verification_code"] = $passcode;
            $_SESSION["verification_expiration_time"] = time() + 300; // Set expiration time for 5 minutes from now
            
        }

        // Store the Remember Me preference.
        $_SESSION["remember_me"] = $rememberMe;

        // Return account information without the password hash.
        echo json_encode([
            "success" => true,
            "message" => "Login successful.",
            "user" => [
                "user_id" => $user["user_id"],
                "first_name" => $user["first_name"],
                "last_name" => $user["last_name"],
                "email" => $user["email"],
                "is_verified" =>  $user["is_verified"]
            ],
            "passcode" => $passcode ?? null
        ]);

    } catch (Throwable $e) {

        // Log the actual error for debugging.
        error_log("Login error: " . $e->getMessage());

        // Return a generic server error.
        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "A server error occurred. Please try again."
        ]);
    }
?>