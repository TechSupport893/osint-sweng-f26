<?php
header('Content-Type: application/json');

session_start();

//Check for active session
if(!isset($_SESSION['session_log']) || !isset($_SESSION['last_active'])) {
    http_response_code(403);
    echo json_encode([
        'message' => 'No active session'
        ]);
    exit;
}

$inactive = time() - $_SESSION['last_active'] > 900; // 15 minutes of inactivity

http_response_code(200);
echo json_encode([
    'inactive' => $inactive,
    'message' => $inactive ? 'Account is inactive' : 'Account is active'
]);

?>