<?php
    header("Content-Type: application/json");

    try {
        // Start the existing session.
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }

        // Get the existing session cookie settings.
        $cookieParams = session_get_cookie_params();

        // Remove all session variables.
        $_SESSION = [];

        // Expire the session cookie in the browser.
        if (ini_get("session.use_cookies")) {
            setcookie(session_name(), "", [
                "expires" => time() - 3600,
                "path" => $cookieParams["path"],
                "domain" => $cookieParams["domain"],
                "secure" => $cookieParams["secure"],
                "httponly" => $cookieParams["httponly"],
                "samesite" => $cookieParams["samesite"]
            ]);
        }

        // Destroy the server-side session.
        session_destroy();

        echo json_encode([
            "success" => true,
            "message" => "Logout successful."
        ]);

    } catch (Throwable $e) {

        error_log("Logout error: " . $e->getMessage());

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "Unable to log out."
        ]);
    }
?>