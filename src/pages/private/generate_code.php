<?php

require_once('connect.php');
function generateCode($userId) {


try {
    //Connect to database
    $conn = connect();

    //Check for existing user ID

    //write sql query
    $sql = "SELECT user_id, verification_code
            FROM `user`
            WHERE user_id = ?
            LIMIT 1";
    
    //prepare sql query
    $stmt = $conn->prepare($sql);

    //bind param to userID and execute
    $stmt = execute([$userId]);
    
    //fetch next row in key-pair format
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    //User validation logic
    if(!$user) {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "error" => "No user associated with user ID."
        ]);
        exit;
    }

    //Generate random passcode
    $passcode = random_int(000000, 999999);

    //Update database
    $sql = "UPDATE `user`
            SET verification_code = ?
            WHERE user_id = ?";
    $stmt = prepare($sql);

    $stmt = execute([$passcode, $userId]);

    //Important for verification code expiration
    $_SESSION["verification_expiration_time"] = time() + 300;
    $_SESSION["verification_code"] = $passcode;

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "message" => "Verification Code Generation Successful.",
        "code" => $passcode
    ]);

    return $passcode;

} catch (Throwable $e) {
    error_log("Code Generation error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "A server error occured. Please try again."
    ]);
}
}

?>