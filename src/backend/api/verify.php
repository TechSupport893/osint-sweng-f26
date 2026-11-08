<?php

header('Content-Type: application/json');

// Allow requests from your React development server
header("Access-Control-Allow-Origin: http://localhost:5173");

// Allow POST and OPTIONS requests
header("Access-Control-Allow-Methods: POST, OPTIONS");

// Allow JSON content headers
header("Access-Control-Allow-Headers: Content-Type");

require_once '../functions/verification.php';

//handle preflight OPTIONS request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}


//accept only POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "error" => "Method not allowed"
    ]);

    exit;
}

//retrieve the verification code from the axios POST request
$data = json_decode(file_get_contents("php://input"), true);
$code = $data['code'] ?? '';

//verification logic
$result = verifyCode($code);
echo json_encode($result);

?>