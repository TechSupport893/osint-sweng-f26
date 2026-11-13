<?php
//Sessions will either be closed manually by the user or automatically after a period of inactivity.

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: http://54.87.32.12:80");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

//For now, I'll just print the data into the console on session end
echo json_encode([
    "message" => "Session ending.",
    "session_data" => $_SESSION
]);
// Free all session variables and destroy the session.
session_unset();
session_destroy();
?>
