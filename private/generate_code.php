<?php
    require_once __DIR__ . '/connect.php';
    function generateCode($userId) {

        try {
            // Resume the session

            if(session_status() === PHP_SESSION_NONE) {
                session_start();
            }
            
            // Connect to database
            $conn = connect();

            // Check for existing user ID

            // write sql query
            $sql = "SELECT user_id, verification_code
                    FROM `user`
                    WHERE user_id = :userId
                    LIMIT 1";
        
            // prepare sql query
            $stmt = $conn->prepare($sql);

            // bind param to userID and execute
            $stmt->execute([":userId" => $userId]);
        
            // fetch next row in key-pair format
            $user = $stmt->fetch(PDO::FETCH_ASSOC);

            // User validation logic
            if(!$user) {
                http_response_code(401);
                echo json_encode([
                    "success" => false,
                    "error" => "No user associated with user ID."
                ]);
                exit;
            }

            // Generate random passcode
            $passcode = random_int(100000, 999999);
            // Update database
            $sql = "UPDATE `user`
                    SET verification_code = :verification_code
                    WHERE user_id = :userId";
            $stmt = $conn->prepare($sql);

            $stmt->execute([
                ":verification_code" => $passcode,
                ":userId" => $userId
            ]);

            // Important for verification code expiration

            $_SESSION["verification_expiration_time"] = time() + 300;
            $_SESSION["verification_code"] = $passcode;
            return $passcode;

        } catch (Throwable $e) {
            error_log("Code Generation error: " . $e->getMessage());
            throw $e;
        }
    }
?>