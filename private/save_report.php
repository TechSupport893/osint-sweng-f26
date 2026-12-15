<?php
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    require_once __DIR__ . "/connect.php";
    require_once __DIR__ ."/find_latency.php";
    require_once __DIR__ . "/search.php";

    header("Content-Type: application/json");

    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    // Helper function to insert standard DNS records
    function insertDnsRecords($conn, $records, $sql, $reportId, $values) {
        if (empty($records)) {
            return;
        }

        $stmt = $conn->prepare($sql);

        foreach ($records as $record) {
            $params = [];

            foreach ($values as $column => $jsonKey) {
                $params[":" . $column] = $record[$jsonKey] ?? null;
            }

            $params[":report_id"] = $reportId;

            $stmt->execute($params);
        }
    }

    try {
        $userId = $_SESSION["user_id"] ?? null;
        if (!is_numeric($userId) || (int) $userId <= 0) {
            http_response_code(401);
            echo json_encode([
                "success" => false,
                "message" => "You must be logged in to save a report."
            ]);
            exit;
        }

        // Receive React request
        $data = json_decode(
            file_get_contents("php://input"), true);

        if (!$data || empty($data["domain"])) {
            throw new Exception("Invalid report data.");
        }

        log_search_action($data["domain"]);

        $dns = $data["dns_results"] ?? [];

        $currentUser = $_SESSION["user_id"];
        $conn = connect();
        $conn->beginTransaction();

        // 1. Create report
        $stmt = $conn->prepare(
            "INSERT INTO report (date_time_created, user_id)
            VALUES (NOW(), :user_id)"
        );
        $stmt->execute([
            ":user_id" => (int) $userId
        ]);

        $reportId = $conn->lastInsertId();
        

        // RDAP Records

        // Get RDAP results
        $rdap = $data["rdap_results"] ?? [];

        // Domain Information Insert

        // Extract registration and expiration dates
        $registrationDate = null;
        $expirationDate = null;

        foreach ($rdap["events"] ?? [] as $event) {
            if (($event["eventAction"] ?? "") === "registration") {
                $registrationDate = $event["eventDate"] ?? null;
            }

            if (($event["eventAction"] ?? "") === "expiration") {
                $expirationDate = $event["eventDate"] ?? null;
            }
        }

        // Create domain information
        $stmt = $conn->prepare(
            "INSERT INTO domain_information
            (registration_date, expiration_date, website_name, report_id)
            VALUES (:registration_date, :expiration_date, :domain, :report_id)"
        );

        $stmt->execute([
            ":registration_date" => $registrationDate,
            ":expiration_date" => $expirationDate,
            ":domain" => $data["domain"],
            ":report_id" => $reportId
        ]);

        $domainInformationId = $conn->lastInsertId();

        // Registration Information Insert
        
        // Find registrar and abuse entities
        $registrar = null;
        $abuse = null;

        foreach ($rdap["entities"] ?? [] as $entity) {

            if (in_array("registrar", $entity["roles"] ?? [], true)) {

                $registrar = $entity;

                foreach ($entity["entities"] ?? [] as $nestedEntity) {

                    if (in_array("abuse", $nestedEntity["roles"] ?? [], true)) {
                        $abuse = $nestedEntity;
                        break;
                    }
                }

                break;
            }
        }

        // Insert registrar information
        if ($registrar !== null) {

            $registrarName = null;
            $ianaId = null;
            $abuseEmail = null;
            $abusePhone = null;

            // Get registrar name
            foreach ($registrar["vcardArray"][1] ?? [] as $field) {

                if (($field[0] ?? "") === "fn") {
                    $registrarName = $field[3] ?? null;
                }
            }

            // Get IANA ID
            foreach ($registrar["publicIds"] ?? [] as $publicId) {

                if (($publicId["type"] ?? "") === "IANA Registrar ID") {
                    $ianaId = (int) $publicId["identifier"];
                }
            }

            // Get abuse contact information
            foreach ($abuse["vcardArray"][1] ?? [] as $field) {

                if (($field[0] ?? "") === "email") {
                    $abuseEmail = $field[3] ?? null;
                }

                if (($field[0] ?? "") === "tel") {
                    $abusePhone = $field[3] ?? null;
                    $abusePhone = preg_replace('/^tel:/', '', $abusePhone);
                }
            }

            // Insert into database
            $stmt = $conn->prepare(
                "INSERT INTO registrar_information
                (name, iana_id, abuse_email, abuse_phone, report_id)
                VALUES
                (:name, :iana_id, :abuse_email, :abuse_phone, :report_id)"
            );

            $stmt->execute([
                ":name" => $registrarName,
                ":iana_id" => $ianaId,
                ":abuse_email" => $abuseEmail,
                ":abuse_phone" => $abusePhone,
                ":report_id" => $reportId
            ]);
        }

        // Get registrar and abuse information
        $registrar = null;
        $abuse = null;

        foreach ($rdap["entities"] ?? [] as $entity) {
            if (in_array("registrar", $entity["roles"] ?? [], true)) {
                $registrar = $entity;

                foreach ($entity["entities"] ?? [] as $nestedEntity) {
                    if (in_array("abuse", $nestedEntity["roles"] ?? [], true)) {
                        $abuse = $nestedEntity;
                        break;
                    }
                }
                break;
            }
        }

        // Domain Status Insert

        // Get domain statuses from RDAP
        $statuses = $rdap["status"] ?? [];

        foreach ($statuses as $status) {

            $status = trim((string) $status);
            if ($status === "") {
                continue;
            }

            $stmt = $conn->prepare(
                "INSERT INTO domain_status (status_code)
                VALUES (:status)
                ON DUPLICATE KEY UPDATE
                    domain_status_id = LAST_INSERT_ID(domain_status_id)"
            );
            $stmt->execute([
                ":status" => $status
            ]);
            $statusId = $conn->lastInsertId();

            // Connect the status to the domain information
            $stmt = $conn->prepare(
                "INSERT INTO domain_information_domain_status
                (domain_information_id, domain_status_id)
                VALUES
                (:domain_information_id, :domain_status_id)"
            );

            $stmt->execute([
                ":domain_information_id" => $domainInformationId,
                ":domain_status_id" => $statusId
            ]);
        }

        // Name Server Insert

        // Get Name Servers from RDAP
        $name_servers = $rdap["nameservers"] ?? [];

        $stmt = $conn->prepare(
                "INSERT INTO name_server
                (server, domain_information_id)
                VALUES
                (:server, :domain_information_id)"
            );

        foreach ($name_servers as $nameserver) {
            
            if (empty($nameserver["ldhName"])){
                continue;
            }

            $stmt->execute([
                ":server" => $nameserver["ldhName"],
                ":domain_information_id" => $domainInformationId
            ]);
        }

        // Certificates

        // SSL Certificate Insertion

        // Get certificate results from the request
        $certificateResults = $data["certificate_results"] ?? [];
        $certificates = $certificateResults["rows"] ?? [];

        // Prepare the SQL statement
        $stmt = $conn->prepare(
            "INSERT INTO ssl_certificate
            (
                serial_hex,
                `match`,
                id,
                not_after,
                not_before,
                key_algorithm,
                issuer,
                report_id
            )
            VALUES
            (
                :serial_hex,
                :match,
                :id,
                :not_after,
                :not_before,
                :key_algorithm,
                :issuer,
                :report_id
            )"
        );

        // Insert each certificate
        foreach ($certificates as $certificate) {

            // Convert ISO 8601 dates into MySQL DATETIME format
            $notAfter = new DateTime($certificate["not_after"]);
            $notBefore = new DateTime($certificate["not_before"]);

            $notAfter = $notAfter->setTimezone(
                new DateTimeZone("UTC")
            )->format("Y-m-d H:i:s");

            $notBefore = $notBefore->setTimezone(
                new DateTimeZone("UTC")
            )->format("Y-m-d H:i:s");

            $stmt->execute([
                ":serial_hex" => $certificate["serial_hex"],
                ":match" => $certificate["match"],
                ":id" => $certificate["id"],
                ":not_after" => $notAfter,
                ":not_before" => $notBefore,
                ":key_algorithm" => $certificate["key_algo"],
                ":issuer" => $certificate["issuer"],
                ":report_id" => $reportId
            ]);
        }

        
        // Subdomain Insertion

        // Get subdomain enumeration results
        $subdomainResults = $data["subdomain_results"] ?? [];

        // Get certificate results
        $certificateResults = $data["certificates_results"]
            ?? $data["certificate_results"]
            ?? [];

        $certificates = $certificateResults["rows"] ?? [];

        // Collect unique subdomains
        $uniqueSubdomains = [];

        // Add subdomain enumeration results
        if (is_array($subdomainResults)) {
            foreach ($subdomainResults as $subdomain) {
                if (!is_string($subdomain) || trim($subdomain) === "") {
                    continue;
                }

                $key = strtolower(trim($subdomain));

                if (!isset($uniqueSubdomains[$key])) {
                    $uniqueSubdomains[$key] = $subdomain;
                }
            }
        }

        // Add certificate hostnames
        foreach ($certificates as $certificate) {

            $hostnames = [];

            if (!empty($certificate["match"])) {
                $hostnames[] = $certificate["match"];
            }

            if (isset($certificate["matches"]) &&
                is_array($certificate["matches"])) {
                $hostnames = array_merge(
                    $hostnames,
                    $certificate["matches"]
                );
            }

            foreach ($hostnames as $hostname) {
                if (!is_string($hostname) || trim($hostname) === "") {
                    continue;
                }

                $key = strtolower(trim($hostname));

                if (!isset($uniqueSubdomains[$key])) {
                    $uniqueSubdomains[$key] = $hostname;
                }
            }
        }

        // Convert to a regular indexed array
        $subdomains = array_values($uniqueSubdomains);

        // Insert subdomains in batches of 500
        $batchSize = 500;
        $totalSaved = 0;

        foreach (array_chunk($subdomains, $batchSize) as $batch) {

            $placeholders = [];
            $parameters = [];

            foreach ($batch as $hostname) {
                $placeholders[] = "(?, ?)";

                $parameters[] = $hostname;
                $parameters[] = $reportId;
            }

            $sql = "
                INSERT INTO subdomain (domain, report_id)
                VALUES " . implode(", ", $placeholders);

            $stmt = $conn->prepare($sql);
            $stmt->execute($parameters);

            $totalSaved += count($batch);
        }

        error_log("Unique subdomains found: " . count($subdomains));
        error_log("Subdomains saved: " . $totalSaved);

        // Latency Insert

        // Latency Insert

        $averagePing = findLatency($data["domain"]);

        error_log("LATENCY DOMAIN: " . $data["domain"]);
        error_log("LATENCY RESULT: " . var_export($averagePing, true));
        error_log("REPORT ID: " . $reportId);

        if ($averagePing !== null) {

            $stmt = $conn->prepare(
                "INSERT INTO latency (average_ping, report_id)
                VALUES (:average_ping, :report_id)"
            );

            $stmt->execute([
                ":average_ping" => $averagePing,
                ":report_id" => $reportId
            ]);

            error_log("LATENCY INSERTED: " . $conn->lastInsertId());

        } else {
            error_log("LATENCY SKIPPED: No successful ping responses.");
        }
        
        // DNS Records    

        // A Record Insert
        insertDnsRecords(
            $conn,
            $dns["A"]["records"] ?? [],
            "INSERT INTO a_record (ipv4_address, ttl, report_id)
            VALUES (:ipv4_address, :ttl, :report_id)",
            $reportId,
            [
                "ipv4_address" => "data",
                "ttl" => "TTL"
            ]
        );

        // AAAA Record Insert
        insertDnsRecords(
            $conn,
            $dns["AAAA"]["records"] ?? [],
            "INSERT INTO aaaa_record (ipv6_address, ttl, report_id)
            VALUES (:ipv6_address, :ttl, :report_id)",
            $reportId,
            [
                "ipv6_address" => "data",
                "ttl" => "TTL"
            ]
        );

        // NS Record Insert
        insertDnsRecords(
            $conn,
            $dns["NS"]["records"] ?? [],
            "INSERT INTO ns_record (server, tts, report_id)
            VALUES (:server, :tts, :report_id)",
            $reportId,
            [
                "server" => "data",
                "tts" => "TTL"
            ]
        );

        // MX Record Insert
        $mxRecords = $dns["MX"]["records"] ?? [];

        if (!empty($mxRecords)) {
            $stmt = $conn->prepare(
                "INSERT INTO mx_record
                (priority, ttl, mail_server, report_id)
                VALUES (:priority, :ttl, :mail_server, :report_id)"
            );

            foreach ($mxRecords as $record) {
                // MX data format: "10 mail.example.com."
                $parts = preg_split('/\s+/', trim($record["data"]), 2);

                if (count($parts) !== 2 || !is_numeric($parts[0])) {
                    continue;
                }

                $stmt->execute([
                    ":priority" => (int) $parts[0],
                    ":ttl" => (int) $record["TTL"],
                    ":mail_server" => $parts[1],
                    ":report_id" => $reportId
                ]);
            }
        }

        // TXT Records Insert
        insertDnsRecords(
            $conn,
            $dns["TXT"]["records"] ?? [],
            "INSERT INTO txt_record (record, report_id)
            VALUES (:record, :report_id)",
            $reportId,
            [
                "record" => "data"
            ]
        );

        // CNAME Record Insert
        insertDnsRecords(
            $conn,
            $dns["CNAME"]["records"] ?? [],
            "INSERT INTO cname_record
            (hostname, canonical_name, ttl, report_id)
            VALUES (:hostname, :canonical_name, :ttl, :report_id)",
            $reportId,
            [
                "hostname" => "name",
                "canonical_name" => "data",
                "ttl" => "TTL"
            ]
        );

        // SPF Record Insert
        insertDnsRecords(
            $conn,
            $dns["SPF"]["records"] ?? [],
            "INSERT INTO spf_record (record, report_id)
            VALUES (:record, :report_id)",
            $reportId,
            [
                "record" => "data"
            ]
        );

        // DMARC Record Insert
        insertDnsRecords(
            $conn,
            $dns["DMARC"]["records"] ?? [],
            "INSERT INTO dmarc_record (record, report_id)
            VALUES (:record, :report_id)",
            $reportId,
            [
                "record" => "data"
            ]
        );

        // DKIM Record Insert
        $dkimSelectors = $dns["DKIM"]["records"] ?? [];

        if (!empty($dkimSelectors)) {
            $stmt = $conn->prepare(
                "INSERT INTO dkim_record (record, report_id)
                VALUES (:record, :report_id)"
            );

            foreach ($dkimSelectors as $selector) {

                // Each selector contains its own records array
                foreach ($selector["records"] ?? [] as $record) {

                    $stmt->execute([
                        ":record" => $record["data"],
                        ":report_id" => $reportId
                    ]);
                }
            }
        }

        $conn->commit();

        $_SESSION['session_log'][] = [
            'timestamp' => time(),
            'action' => 'generate report',
            'reportId' => $reportId,
        ];

        echo json_encode([
            "success" => true,
            "report_id" => $reportId,
            "message" => "Report saved successfully."
        ]);

    } 
    catch (Throwable $e) {
        if (isset($conn) && $conn instanceof PDO && $conn->inTransaction()) {
            $conn->rollBack();
        }

        error_log("SAVE REPORT ERROR: " . $e->getMessage());

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => $e->getMessage(),
            "file" => basename($e->getFile()),
            "line" => $e->getLine()
        ]);
    }
?>