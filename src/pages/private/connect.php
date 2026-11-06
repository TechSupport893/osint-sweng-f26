<?php
    function connect(): PDO {
        $host = '172.17.0.1';
        $db   = 'kognosint_db';
        $user = 'kognosint';
        $pass = 'Kognosint2026';
        $port = 3306;

        $dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";

        try {
            $dbh = new PDO($dsn, $user, $pass);
            $dbh->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            return $dbh;
        } catch (PDOException $e) {
            die("Connection failed: " . $e->getMessage());
        }
    }
?>