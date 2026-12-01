<?php

    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    require_once __DIR__ . "/search.php";
    header("Content-type:application/json");
    header("Access-Control-Allow-Origin: http://54.87.32.12:80");
    header("Access-Control-Allow-Methods: POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");

    $data = json_decode(file_get_contents("php://input"), true);

    $isValidDomain = validate_input($data["domain"]);
        if (isset($isValidDomain["valid"])) {
            http_response_code(200);
            echo json_encode([
                "success" => $isValidDomain["valid"],
                "message" =>  $isValidDomain["message"] ?? "Valid domain."
            ]);
        }

?>