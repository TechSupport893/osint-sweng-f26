<?php
//Sessions will either be closed manually by the user or automatically after a period of inactivity.

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://54.87.32.12:80");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$data = json_decode(file_get_contents("php://input"), true);
$reason = $data["reason"] ?? "unknown";
$_SESSION["session_log"][] = [
    "action" => "close_session",
    "reason" => $reason,
    "timestamp" => time()
];
$_SESSION["duration"] = time() - ($_SESSION["session_start"] ?? time());
//For now, I'll just print the data into the console on session end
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