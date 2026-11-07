<?php 
    require_once ('connect.php');
    function deleteReport($conn, $reportId) {
        $sql = "DELETE FROM report WHERE report_id = :report_id";

        try {
            $stmt = $conn->prepare($sql);

            $stmt->bindParam("report_id", $reportId, PDO::PARAM_INT);

            $stmt->execute();

            return $stmt->rowCount() > 0;
        } 
        catch (PDOException $e) {
            error_log("Error deleting report: " . $e->getMessage());
            return false;
        }
    }
?>