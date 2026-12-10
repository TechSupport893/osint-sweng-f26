<?php
    header('Content-Type: application/json');

    session_start();

    //Check for active session
    if(isset($_SESSION['session_log']) &&isset($_SESSION['last_active'])) {
        $inactive = time() - $_SESSION['last_active'] > 900; // 15 minutes of inactivity
    } else {
        $inactive = true;
    }


    http_response_code(200);
    echo json_encode([
        'inactive' => $inactive,
        'message' => $inactive ? 'Account is inactive' : 'Account is active'
    ]);

?>