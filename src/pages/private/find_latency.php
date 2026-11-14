<?php

function findLatency($domain, $conn, $reportId)
{
    // Run ping 10 times
    $command = "ping -c 10 -W 2 " . escapeshellarg($domain) . " 2>&1";

    $output = [];
    $returnCode = 0;

    exec($command, $output, $returnCode);

    $totalPing = 0;
    $successfulPings = 0;

    // Extract ping times
    foreach ($output as $line) {
        if (preg_match('/time=([\d.]+)\s*ms/', $line, $matches)) {
            $totalPing += (float) $matches[1];
            $successfulPings++;
        }
    }

    // Calculate average ping
    $averagePing = 0;

    if ($successfulPings > 0) {
        $averagePing = (int) round(
            $totalPing / $successfulPings
        );
    }

    error_log("Average ping for $domain: $averagePing ms");

    return $averagePing;
}