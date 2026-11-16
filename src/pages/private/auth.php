<?php
    require_once 'connect.php';
    
    $host = $_SERVER["HTTP_HOST"];

    $scriptPath = parse_url($_SERVER["SCRIPT_NAME"], PHP_URL_PATH);
    $pathParts = explode("/", trim($scriptPath, "/"));
    $branch = $pathParts[0] ?? "";

    // concatenates http:// to host ip to branch name
    define("BASE_URL", ("http://" . $host . ($branch !== "" ? "/" . $branch : "")));
    echo BASE_URL

    // Start the PHP session
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            "lifetime" => 0,
            "path" => "/",
            "secure" => !empty($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off",
            "httponly" => true,
            "samesite" => "Lax"
        ]);
        session_start();
    }

    $maxUnactive = 900;

    //checks when user was last active (swapping pages or sending post)
    if(isset($_SESSION['last_active'])){
        $timeUnactive = time() - $_SESSION['last_active'];

        if($timeUnactive > $maxUnactive){
            $_SESSION = [];

            if(ini_get('session.use_cookies')){
                $params = session_get_cookie_params();
                setcookie(
                    session_name(),
                    '',
                    time() - 42000,
                    $params['path'],
                    $params['domain'],
                    $params['secure'],
                    $params['httponly']
                );
            }

            session_destroy();
            session_start();
            $_SESSION['message'] = "You were logged out after being inactive.";
            $_SESSION['previous_page'] = $_SERVER['REQUEST_URI'];
            header("Location: " . BASE_URL . '/login');
            exit;
        }
    }

    if(is_logged_in()){
        $_SESSION['last_active'] = time();
        
        $uri = $_SERVER['REQUEST_URI'] ?? '';
        if (strpos($uri, '/login') === false ){
            $_SESSION['previous_page'] = $uri;
        }
    }

    function is_logged_in(): bool {
        return isset($_SESSION['user_id']);
    }

    //requires you logged in
    function require_login(): void {
        if (!is_logged_in()){
            $_SESSION['previous_page'] = $_SERVER['REQUEST_URI'];
            header('Location: ' . BASE_URL . '/login');
            exit();
        }
    }

    //gets current user
    function current_user(): ?array {

    if (!is_logged_in()) {
        return null;
    }

    static $cachedUser = false;

    if ($cachedUser !== false) {
        return $cachedUser;
    }

    try {
        // Add Bind Params Later
        $conn = connect();

        $stmt = $conn->prepare(
            "SELECT user_id, first_name, last_name, email, is_verified
             FROM `user`
             WHERE user_id = ?"
        );

        $stmt->execute([$_SESSION["user_id"]]);

        $cachedUser = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;

        return $cachedUser;

    } catch (PDOException $e) {
        error_log("Current user lookup failed: " . $e->getMessage());

        http_response_code(500);
        exit("Unable to retrieve user information.");
    }
}
?>  