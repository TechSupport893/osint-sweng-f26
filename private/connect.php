<?php
    function connect(): PDO {
        // Read database settings from environment variables.
        // Defaults preserve the current development server configuration.
        $host = getenv('DB_HOST') ?: '172.17.0.1';
        $db   = getenv('DB_NAME') ?: 'kognosint_db';
        $user = getenv('DB_USER') ?: 'kognosint';
        $pass = getenv('DB_PASSWORD') ?: 'Kognosint2026';
        $port = getenv('DB_PORT') ?: '3306';

        $dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";

        try {
            $conn = new PDO($dsn, $user, $pass);
            $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            return $conn;
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            die("Unable to connect to the database.");
        }
    }
?>