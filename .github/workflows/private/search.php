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

function validate_input($input) {
    $domain = strtolower(trim($input));

    if(empty($domain)) {
        return [
            "valid" => false,
            "message" => "Input is empty."
        ];
    }

    // Reject URLs, paths, and other unwanted characters
    if (preg_match('/[\/?#@\s]/', $domain) ||
        str_contains($domain, '://')) {
        return [
            "valid" => false,
            "message" => "Enter a domain name, not a URL."
        ];
    }

    //Trim optional trailing DNS root period
    $domain = rtrim($domain, '.');

    //Validate domain length
    if(strlen($domain) > 253) {
        return [
            "valid" => false,
            "message" => "Input is too long."
        ];
    }

    //Validate domain format
    if (!filter_var($domain, FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME) || substr_count($domain, '.') < 1) {
            return [
                "valid" => false,
                "message" => "Invalid domain format."
            ];
        }
    // Check if the domain exists
    if (
        checkdnsrr($domain, "A") ||
        checkdnsrr($domain, "AAAA") ||
        checkdnsrr($domain, "MX") ||
        checkdnsrr($domain, "NS") 
    ) {
        return [
            "valid" => true,
            "message" => "Input is valid and domain exists."
        ];

    } 
    
    return [
        "valid" => false,
        "message" => "Domain does not exist."
    ];
}
?>