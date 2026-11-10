<?php
    require_once "connect.php";
    require_once "delete_report.php";

    $message = "";
    $conn = connect();
    
    if ($_SERVER["REQUEST_METHOD"] === "POST") {
        $reportId = $_POST["report_id"];

        if (deleteReport($conn, $reportId)) {
            $message = "SQL query executed successfully!";
        } else {
            $message = "Error deleting report.";
        }
    }
?>

<!DOCTYPE html>
<html>
<head>
    <title>Test Delete Report</title>
</head>
<body>

    <h1>Delete Report Test</h1>

    <form method="POST">
        <label for="report_id">Report ID:</label>
        <input type="number" name="report_id" id="report_id" required>

        <button type="submit">Delete Report</button>
    </form>

    <p><?php echo htmlspecialchars($message); ?></p>

</body>
</html>