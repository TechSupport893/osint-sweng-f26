<?php
    session_start();
    require_once __DIR__ . "/connect.php";

    header("Content-Type: application/json; charset=UTF-8");

    // Retrieve multiple records
    function getRecords($conn, $sql, $params = []) {

        $stmt = $conn->prepare($sql);
        $stmt->execute($params);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Retrieve one record
    function getSingleRecord($conn, $sql, $params = []) {

        $stmt = $conn->prepare($sql);
        $stmt->execute($params);

        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        return $result ?: null;
    }

    // Replace missing individual values with N/A
    function formatValues($data) {

        if ($data === null) {
            return "N/A";
        }

        foreach ($data as $key => $value) {

            if ($value === null || $value === "") {
                $data[$key] = "N/A";
            }
        }

        return $data;
    }

    // Replace empty record collections with N/A
    function formatRecords($records) {

        if (empty($records)) {
            return "N/A";
        }

        return array_map("formatValues", $records);
    }

    try {
        $userId = $_SESSION["user_id"] ?? null;
        if (!is_numeric($userId) || (int) $userId <= 0) {
            http_response_code(401);
            throw new Exception("You must be logged in to view this report.");
        }

        // 1. Validate report ID

        $reportId = $_GET["report_id"] ?? null;

        if (
            !is_string($reportId) ||
            !ctype_digit($reportId) ||
            (int) $reportId <= 0
        ) {
            http_response_code(400);
            throw new Exception("Invalid report ID.");
        }

        $reportId = (int) $reportId;

        $conn = connect();

        // 2. Retrieve main report

        $report = getSingleRecord(
            $conn,
            "SELECT report_id, date_time_created
            FROM report
            WHERE report_id = :report_id AND user_id = :user_id",
            [
                ":report_id" => $reportId,
                ":user_id" => (int) $userId
            ]
        );

        if ($report === null) {
            http_response_code(404);
            throw new Exception("Report not found.");
        }

        // 3. Domain Information

        $domainInformation = getSingleRecord(
            $conn,
            "SELECT
                domain_information_id,
                website_name,
                registration_date,
                expiration_date
            FROM domain_information
            WHERE report_id = :report_id",
            [":report_id" => $reportId]
        );

        $domainInformationId =
            $domainInformation["domain_information_id"] ?? null;

        $statuses = [];
        $nameServers = [];

        if ($domainInformationId !== null) {

            // Retrieve domain statuses

            $statuses = getRecords(
                $conn,
                "SELECT ds.status_code
                FROM domain_information_domain_status dids
                JOIN domain_status ds
                    ON dids.domain_status_id = ds.domain_status_id
                WHERE dids.domain_information_id = :domain_information_id",
                [":domain_information_id" => $domainInformationId]
            );

            $statuses = array_column($statuses, "status_code");

            // Retrieve name servers

            $nameServers = getRecords(
                $conn,
                "SELECT server
                FROM name_server
                WHERE domain_information_id = :domain_information_id",
                [":domain_information_id" => $domainInformationId]
            );

            $nameServers = array_column($nameServers, "server");
        }

        // 4. Registrar Information

        $registrar = getSingleRecord(
            $conn,
            "SELECT
                name,
                iana_id,
                abuse_email,
                abuse_phone
            FROM registrar_information
            WHERE report_id = :report_id",
            [":report_id" => $reportId]
        );

        // 5. SSL Certificates

        $certificates = getRecords(
            $conn,
            "SELECT
                serial_hex,
                `match`,
                id,
                not_after,
                not_before,
                key_algorithm,
                issuer
            FROM ssl_certificate
            WHERE report_id = :report_id",
            [":report_id" => $reportId]
        );

        // 6. Subdomains

        $subdomains = getRecords(
            $conn,
            "SELECT domain
            FROM subdomain
            WHERE report_id = :report_id",
            [":report_id" => $reportId]
        );

        $subdomains = array_column($subdomains, "domain");

        // 7. Latency

        $latency = getSingleRecord(
            $conn,
            "SELECT average_ping
            FROM latency
            WHERE report_id = :report_id",
            [":report_id" => $reportId]
        );

        // 8. DNS Records

        $dnsRecords = [

            "A" => getRecords(
                $conn,
                "SELECT ipv4_address, ttl
                FROM a_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            ),

            "AAAA" => getRecords(
                $conn,
                "SELECT ipv6_address, ttl
                FROM aaaa_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            ),

            "NS" => getRecords(
                $conn,
                "SELECT server, tts
                FROM ns_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            ),

            "MX" => getRecords(
                $conn,
                "SELECT priority, ttl, mail_server
                FROM mx_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            ),

            "TXT" => getRecords(
                $conn,
                "SELECT record
                FROM txt_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            ),

            "CNAME" => getRecords(
                $conn,
                "SELECT hostname, canonical_name, ttl
                FROM cname_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            ),

            "SPF" => getRecords(
                $conn,
                "SELECT record
                FROM spf_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            ),

            "DMARC" => getRecords(
                $conn,
                "SELECT record
                FROM dmarc_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            ),

            "DKIM" => getRecords(
                $conn,
                "SELECT record
                FROM dkim_record
                WHERE report_id = :report_id",
                [":report_id" => $reportId]
            )
        ];

        // 9. Construct final response

        $response = [

            "success" => true,

            "report" => [

                "report_id" => $reportId,

                "date_time_created" =>
                    $report["date_time_created"] ?? "N/A",

                "domain_information" => [

                    "domain_information_id" =>
                        $domainInformation["domain_information_id"] ?? "N/A",

                    "website_name" =>
                        $domainInformation["website_name"] ?? "N/A",

                    "registration_date" =>
                        $domainInformation["registration_date"] ?? "N/A",

                    "expiration_date" =>
                        $domainInformation["expiration_date"] ?? "N/A",

                    "statuses" => !empty($statuses)
                        ? $statuses
                        : "N/A",

                    "name_servers" => !empty($nameServers)
                        ? $nameServers
                        : "N/A"
                ],

                "registrar_information" =>
                    formatValues($registrar),

                "ssl_certificates" =>
                    formatRecords($certificates),

                "subdomains" => !empty($subdomains)
                    ? $subdomains
                    : "N/A",

                "latency" => formatValues($latency),

                "dns_records" => [

                    "A" => formatRecords($dnsRecords["A"]),

                    "AAAA" => formatRecords($dnsRecords["AAAA"]),

                    "NS" => formatRecords($dnsRecords["NS"]),

                    "MX" => formatRecords($dnsRecords["MX"]),

                    "TXT" => formatRecords($dnsRecords["TXT"]),

                    "CNAME" => formatRecords($dnsRecords["CNAME"]),

                    "SPF" => formatRecords($dnsRecords["SPF"]),

                    "DMARC" => formatRecords($dnsRecords["DMARC"]),

                    "DKIM" => formatRecords($dnsRecords["DKIM"])
                ]
            ]
        ];

        // 10. Return JSON

        echo json_encode(
            $response,
            JSON_PRETTY_PRINT |
            JSON_UNESCAPED_SLASHES |
            JSON_INVALID_UTF8_SUBSTITUTE
        );

    } catch (Throwable $e) {

        if (http_response_code() < 400) {
            http_response_code(500);
        }

        error_log("GET REPORT ERROR: " . $e->getMessage());

        echo json_encode([
            "success" => false,
            "message" => $e->getMessage()
        ]);
    }

?>