<?php
    // Sessions will either be closed manually by the user or automatically after a period of inactivity.

    require_once('connect.php');

    header("Content-Type: application/json");
    header("Access-Control-Allow-Origin: http://54.87.32.12:80");
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");

    // Start the session if it hasn't been started yet.
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    // Get the reason for closing the session from the request body.
    // The two possible reasons are "manual" and "timeout".
    $data = json_decode(file_get_contents("php://input"), true);
    $reason = $data["reason"] ?? "unknown";

    // Log the session closure action with the reason and timestamp.
    $_SESSION["session_log"][] = [
        "timestamp" => time(),
        "action" => "close_session",
        "reason" => $reason
    ];

    // Calculate the session duration before closing it.
    $_SESSION["duration"] = time() - ($_SESSION["session_start"] ?? time());

    // Store session data in database.

    try 
    {
        $conn = connect();

        $sql = "INSERT INTO `session` (session_id, timestamp, duration, actions, user_id) 
                VALUES (:session_id, :timestamp, :duration, :actions, :user_id)";
        $stmt = $conn->prepare($sql);
        $stmt->execute([
            ':session_id' => session_id(),
            ':timestamp' => time(),
            ':duration' => $_SESSION["duration"] ?? 0,
            ':actions' => json_encode($_SESSION["session_log"]),
            ':user_id' => $_SESSION["user_id"] ?? null
        ]);

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            "message" => "Error storing session information in database.",
            "error" => $e->getMessage()
        ], JSON_PRETTY_PRINT);
        exit;
    }

    // Send the response back to the client.

    http_response_code(200);
    echo json_encode([
        "message" => "Session ending.",
        "user_id" => $_SESSION["user_id"] ?? null,
        "session_id" => session_id(),
        "actions" => $_SESSION["session_log"],
        "last_active" => $_SESSION["last_active"] ?? null,
        "duration" => $_SESSION["duration"] ?? 0
    ], JSON_PRETTY_PRINT);
    // Free all session variables and destroy the session.
    session_unset();
    session_destroy();
?>