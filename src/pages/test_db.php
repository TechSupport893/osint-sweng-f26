<?php
require_once '../private/connect.php';

try {
    $pdo = connect();
    echo "Successfully connected to kognosint_db!";
} catch (Throwable $e) {
    http_response_code(500);
    echo "Database connection failed.";
}
?>