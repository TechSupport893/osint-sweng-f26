<?php

require_once('connect.php');

header("Content-type:application/json");

// Allow requests from web server
header("Access-Control-Allow-Origin: http://54.87.32.12:80");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

session_start();

//Accept preflight OPTIONS request
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}


//Accept only POST or OPTIONS requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "error" => "Method not allowed"
    ]);

    exit;
}

try {
    //Retrieve the verification code from the axios POST request
    $data = json_decode(file_get_contents("php://input"), true);
    $code = $data['code'] ?? '';

    //Retrieve user ID from session
    $userId = $_SESSION["user_id"];

    $conn = connect();
    //Gather verification code from database
    $sql = "SELECT verification_code
            FROM `user`
            WHERE user_id = ?
            LIMIT 1";

    $stmt = $conn->prepare($sql);
    $stmt->execute([$userId]);

    $codeToCompare = $stmt->fetch(PDO::FETCH_ASSOC);
    if(time() > $_SESSION["verification_expiration_time"]) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Verification code has expired."
        ]);
        exit;
    }

    //Compare codes
    if((int)$code !== $codeToCompare['verification_code'] ) {
        // Log the invalid verification attempt in the session log
        $_SESSION["session_log"][] = json_encode([
            "timestamp" => time(),
            "action" => "invalid_verification_attempt"
        ]);
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message"=> "Invalid code entered. Please try again.",
            "client-datatype"=> gettype($code),
            "server-datatype"=> gettype($codeToCompare),
        ]);
    } else {
        // Update user as verified in the database
        $sql = "UPDATE `user` 
                SET is_verified = 1 
                WHERE user_id = :userId";
        $stmt = $conn->prepare($sql);
        $stmt->execute(['userId' => $userId]);
        // Log the successful verification action in the session log
        $_SESSION["session_log"][] = json_encode([
            "timestamp" => time(),
            "action" => "account_verified"
        ]);

        http_response_code(200);
        echo json_encode([
            "success"=> true,
            "message"=> "Account successfully validated."
        ]);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message"=> "An error occurred: " . $e->getMessage()
    ]);
}

?>