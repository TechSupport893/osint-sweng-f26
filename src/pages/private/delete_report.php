<?php 
    include('connect.php');
    $conn = connect();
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