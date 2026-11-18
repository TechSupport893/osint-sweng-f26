import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { pdf } from "@react-pdf/renderer";
import { Title } from "../components/Title";
import { Pressable } from "../components/Pressable";
import PDFViewer, { ReportDocument } from "../components/PDFViewer.jsx";
import Alert from "../components/Alert.jsx";

export default function Results() {
  const location = useLocation();
  const reportId =
    location.state?.reportId ??
    new URLSearchParams(location.search).get("report_id");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(Boolean(reportId));
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const baseUrl = `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}`;

  useEffect(() => {
    if (!reportId) {
      return undefined;
    }

    const controller = new AbortController();

    const fetchReport = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${baseUrl}/src/pages/private/get_report.php?report_id=${encodeURIComponent(reportId)}`,
          {
            headers: { Accept: "application/json" },
            signal: controller.signal,
          },
        );
        const responseText = await response.text();
        let data;

        try {
          data = JSON.parse(responseText);
        } catch (parseError) {
          console.error("get_report.php returned a non-JSON response.", {
            status: response.status,
            contentType: response.headers.get("content-type"),
            responseBody: responseText.slice(0, 1000),
          });
          throw new Error(
            `The report endpoint returned invalid JSON (HTTP ${response.status}). Check the console for the PHP response.`,
            { cause: parseError },
          );
        }

        if (!response.ok || !data.success || !data.report) {
          throw new Error(data.message || "Failed to load report.");
        }

        setReport(data.report);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          console.error("Error fetching report:", fetchError);
          setError(fetchError.message || "Unable to load the report.");
          setReport(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReport();
    return () => controller.abort();
  }, [baseUrl, reportId]);

  const handleExport = async () => {
    if (!report) {
      return;
    }

    setExporting(true);
    setError("");

    try {
      const blob = await pdf(<ReportDocument report={report} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${report.domain_information?.website_name || "report"}-report.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (exportError) {
      console.error("PDF export error:", exportError);
      setError("Could not generate the PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="body">
      <Title>Results Report</Title>

      {report && (
        <div className="flex justify-end px-8 py-2">
          <Pressable onClick={handleExport} disabled={exporting}>
            {exporting ? "Generating..." : "Export as PDF"}
          </Pressable>
        </div>
      )}

      {error && <Alert type="error" name="Error" description={error} />}

      {loading && <p>Loading report...</p>}
      {!loading && !report && !error && (
        <p>No report selected. Run a search first.</p>
      )}
      {report && <PDFViewer report={report} />}
    </div>
  );
}
