<?php
// This file will handle the search functionality for the private section.

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: http://54.87.32.12:80");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Start the session if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// For now, just return the posted data as JSON
$data = json_decode(file_get_contents('php://input'), true);

// Initialize session log array if not already set
if (!isset($_SESSION["session_log"])) {
    $_SESSION["session_log"] = array([
        "timestamp" => time(),
        "action" => "search",
        "domain" => $data["domain"] ?? "N/A"
    ]);
}

    $_SESSION["last_active"] = time();

// Log the search action in the session log
$_SESSION["session_log"][] = [
    "timestamp" => time(),
    "action" => "search",
    "domain" => $data["domain"] ?? "N/A"
];

http_response_code(200);
echo json_encode([
    "message" => "Search logged.",
    "actions" => $_SESSION["session_log"]
], JSON_PRETTY_PRINT);

?>