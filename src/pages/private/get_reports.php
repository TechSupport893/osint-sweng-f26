<?php
    session_start();
    header("Content-Type: application/json; charset=UTF-8");

    require_once __DIR__ . "/connect.php";

    try {
        $userId = $_SESSION["user_id"] ?? null;
        if (!is_numeric($userId) || (int) $userId <= 0) {
            http_response_code(401);
            echo json_encode([
                "success" => false,
                "message" => "You must be logged in to view report history."
            ]);
            exit;
        }

        $conn = connect();
        $stmt = $conn->prepare(
            "SELECT
                r.report_id,
                DATE_FORMAT(r.date_time_created, '%Y-%m-%dT%H:%i:%s') AS generated_at,
                di.website_name AS domain,
                TRIM(CONCAT(u.first_name, ' ', u.last_name)) AS requested_by
            FROM report r
            JOIN `user` u ON u.user_id = r.user_id
            LEFT JOIN domain_information di ON di.report_id = r.report_id
            WHERE r.user_id = :user_id
            ORDER BY r.date_time_created DESC, r.report_id DESC"
        );
        $stmt->execute([":user_id" => (int) $userId]);

        $reports = array_map(
            static function ($report) {
                return [
                    "id" => (int) $report["report_id"],
                    "path" => "/results?report_id=" . urlencode($report["report_id"]),
                    "domain" => $report["domain"] ?? "Unknown domain",
                    "generatedAt" => $report["generated_at"],
                    "requestedBy" => trim($report["requested_by"] ?? "") ?: "Unknown"
                ];
            },
            $stmt->fetchAll(PDO::FETCH_ASSOC)
        );

        echo json_encode([
            "success" => true,
            "reports" => $reports
        ]);
    } catch (Throwable $e) {
        error_log("GET REPORT HISTORY ERROR: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Unable to load report history."
        ]);
    }
?>
