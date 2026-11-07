<?php 
    require_once ('connect.php');
    function deleteReport($conn, $reportId) {
        $sql = "DELETE FROM report WHERE report_id = ?";

        $stmt = $conn->prepare($sql);

        if (!$stmt) {
            return false;
        }

        $stmt->bind_param("i", $reportId);

        $success = $stmt->execute();

        $stmt->close();

        return $success;
    }
?>