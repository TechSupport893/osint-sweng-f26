<?php
// This file will handle the search functionality for the private section.

function log_search_action($data) {

// Start the session if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Initialize session log array if not already set
if (!isset($_SESSION["session_log"])) {
    $_SESSION["session_log"] = array([
        "timestamp" => time(),
        "action" => "search",
        "domain" => $data ?? "N/A"
    ]);
}
$_SESSION["last_active"] = time();

// Log the search action in the session log
$_SESSION["session_log"][] = [
    "timestamp" => time(),
    "action" => "search",
    "domain" => $data ?? "N/A"
];

}
?>