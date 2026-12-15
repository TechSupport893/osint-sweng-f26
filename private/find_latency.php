<?php

    function findLatency($domain)
    {
        $command = "ping -c 10 -W 2 " . escapeshellarg($domain) . " 2>&1";

        $output = [];
        $returnCode = 0;

        exec($command, $output, $returnCode);

        $totalPing = 0;
        $successfulPings = 0;

        foreach ($output as $line) {
            if (preg_match('/time[=<]([\d.]+)\s*ms/', $line, $matches)) {
                $totalPing += (float) $matches[1];
                $successfulPings++;
            }
        }

        if ($successfulPings === 0) {
            return null;
        }

        return $totalPing / $successfulPings;
    }
?>