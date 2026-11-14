<?php

    session_start();

    require_once __DIR__ . "/connect.php";

    header("Content-Type: application/json");

    // Helper function to insert standard DNS records
    function insertDnsRecords($conn, $records, $sql, $reportId, $values, $emptyValues) {

        $stmt = $conn->prepare($sql);

        // If no records exist, insert N/A
        if (empty($records)) {

            $params = [":report_id" => $reportId];

            foreach ($emptyValues as $column => $value) {
                $params[":" . $column] = $value;
            }

            $stmt->execute($params);
            return;
        }

        // Otherwise, insert all actual records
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
        // Receive React request
        $data = json_decode(file_get_contents("php://input"), true);

        if (!$data || empty($data["domain"])) {
            throw new Exception("Invalid report data.");
        }

        $dns = $data["dns_results"] ?? [];

        $conn = connect();
        $conn->beginTransaction();

        // 1. Create report
        $stmt = $conn->prepare(
            "INSERT INTO report (date_time_created)
            VALUES (NOW())"
        );
        $stmt->execute();

        $reportId = $conn->lastInsertId();

        // 2. Create domain information
        $stmt = $conn->prepare(
            "INSERT INTO domain_information
            (website_name, report_id)
            VALUES (:domain, :report_id)"
        );

        $stmt->execute([
            ":domain" => $data["domain"],
            ":report_id" => $reportId
        ]);

        $domainInformationId = $conn->lastInsertId();

        // A RECORDS
        insertDnsRecords(
            $conn,
            $dns["A"]["records"] ?? [],
            "INSERT INTO a_record (ipv4_address, ttl, report_id)
            VALUES (:ipv4_address, :ttl, :report_id)",
            $reportId,
            [
                "ipv4_address" => "data",
                "ttl" => "TTL"
            ],
            [
                "ipv4_address" => "N/A",
                "ttl" => null
            ]
        );

        // AAAA RECORDS
        insertDnsRecords(
            $conn,
            $dns["AAAA"]["records"] ?? [],
            "INSERT INTO aaaa_record (ipv6_address, ttl, report_id)
            VALUES (:ipv6_address, :ttl, :report_id)",
            $reportId,
            [
                "ipv6_address" => "data",
                "ttl" => "TTL"
            ],
            [
                "ipv6_address" => "N/A",
                "ttl" => null
            ]
        );

        // NS RECORDS
        insertDnsRecords(
            $conn,
            $dns["NS"]["records"] ?? [],
            "INSERT INTO ns_record (server, tts, report_id)
            VALUES (:server, :tts, :report_id)",
            $reportId,
            [
                "server" => "data",
                "tts" => "TTL"
            ],
            [
                "server" => "N/A",
                "tts" => null
            ]
        );

        // MX RECORDS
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

        // TXT Records
        insertDnsRecords(
            $conn,
            $dns["TXT"]["records"] ?? [],
            "INSERT INTO txt_record (record, report_id)
            VALUES (:record, :report_id)",
            $reportId,
            [
                "record" => "data"
            ],
            [
                "record" => "N/A"
            ]
        );

        // CNAME Records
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
            ],
            [
                "hostname" => "N/A",
                "canonical_name" => "N/A",
                "ttl" => null
            ]
        );

        // SPF RECORDS
        insertDnsRecords(
            $conn,
            $dns["SPF"]["records"] ?? [],
            "INSERT INTO spf_record (record, report_id)
            VALUES (:record, :report_id)",
            $reportId,
            [
                "record" => "data"
            ],
            [
                "record" => "N/A"
            ]
        );

        // DMARC RECORDS
        insertDnsRecords(
            $conn,
            $dns["DMARC"]["records"] ?? [],
            "INSERT INTO dmarc_record (record, report_id)
            VALUES (:record, :report_id)",
            $reportId,
            [
                "record" => "data"
            ],
            [
                "record" => "N/A"
            ]
        );

        // DKIM RECORDS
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

        // Additional DNS, RDAP, and subdomain inserts go here.

        // 3. Associate report with logged-in user
        // Use your existing session user_id here.

        $conn->commit();

        echo json_encode([
            "success" => true,
            "report_id" => $reportId,
            "message" => "Report saved successfully."
        ]);

    } catch (Exception $e) {

        if ($conn->inTransaction()) {
            $conn->rollBack();
        }

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => $e->getMessage()
        ]);
    }
?>