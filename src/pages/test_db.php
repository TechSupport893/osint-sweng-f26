<?php

ini_set('display_errors', 1);
error_reporting(E_ALL);

echo "PHP is running!<br>";

require_once __DIR__ . '/private/connect.php';

echo "Connect file loaded!<br>";

try {
    $pdo = connect();

    echo "Successfully connected to MySQL!<br>";

    $result = $pdo->query("SELECT DATABASE()");

    echo "Connected database: " . $result->fetchColumn();

} catch (Throwable $e) {
    echo "Connection failed: " . $e->getMessage();
}

?>