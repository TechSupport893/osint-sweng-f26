<?php
    header("Content-Type: application/json");

    require_once __DIR__ . "/connect.php";

    try {
        // Start or resume the existing PHP session.
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        // Check whether a user ID exists in the session.
        if (!isset($_SESSION["user_id"])) {
            http_response_code(401);

            echo json_encode([
                "success" => false,
                "message" => "No active session."
            ]);
            exit;
        }

        // Connect to the database.
        $conn = connect();

        // Retrieve the logged-in user's information.
        $sql = "SELECT user_id, first_name, last_name, email, is_verified
                FROM `user`
                WHERE user_id = ?
                LIMIT 1";

        $stmt = $conn->prepare($sql);
        $stmt->execute([$_SESSION["user_id"]]);

        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        // Verify that the account still exists.
        if (!$user) {
            session_unset();
            session_destroy();

            http_response_code(401);

            echo json_encode([
                "success" => false,
                "message" => "User account not found."
            ]);
            exit;
        }

        // Update the last active timestamp.
        $_SESSION["last_active"] = time();

        // Return the authenticated user's information.
        echo json_encode([
            "success" => true,
            "message" => "Session is active.",
            "user" => [
                "user_id" => $user["user_id"],
                "first_name" => $user["first_name"],
                "last_name" => $user["last_name"],
                "email" => $user["email"],
                "is_verified" => (bool) $user["is_verified"]
            ]
        ]);

    } catch (Throwable $e) {

        // Log the actual error for debugging.
        error_log("Session check error: " . $e->getMessage());

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "Unable to verify session."
        ]);
    }
?>