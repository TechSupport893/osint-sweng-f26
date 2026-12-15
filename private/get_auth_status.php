<?php

    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    header("Access-Control-Allow-Origin: http://54.87.32.12:80");
    header("Access-Control-Allow-Methods: POST, OPTIONS");

    $user = $_SESSION['user_id'] ?? null;

    http_response_code(200);
    
    echo json_encode([
        'authenticated' => isset($user),
        'user' => $user
    ]);

?>