import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { pdf } from "@react-pdf/renderer";
import { Title } from "../components/Title";
import { Pressable } from "../components/Pressable";
import PDFViewer, { ReportDocument } from "../components/PDFViewer.jsx";
import Alert from "../components/Alert.jsx";
import { getReportFileName } from "../utils/reportFileName.js";

export default function Results() {
  const location = useLocation();
  const reportId =
    location.state?.reportId ??
    new URLSearchParams(location.search).get("report_id");
  const dnsLookupWarnings = location.state?.dnsLookupWarnings ?? {};
  const dnsLookupWarningText = Object.entries(dnsLookupWarnings)
    .map(([type, message]) => `${type}: ${message}`)
    .join("; ");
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
        const data = await response.json();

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
      const blob = await pdf(
        <ReportDocument report={report} dnsLookupWarnings={dnsLookupWarnings} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = getReportFileName(report);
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
        <div className="flex justify-center px-8 py-2">
          <Pressable onClick={handleExport} disabled={exporting}>
            {exporting
              ? "Generating..."
              : `Download ${getReportFileName(report)}`}
          </Pressable>
        </div>
      )}

      {error && <Alert type="error" name="Error" description={error} />}
      {report && dnsLookupWarningText && (
        <Alert
          type="warning"
          name="Some DNS lookups were incomplete"
          description={dnsLookupWarningText}
        />
      )}

      {loading && <p>Loading report...</p>}
      {!loading && !report && !error && (
        <p>No report selected. Run a search first.</p>
      )}
      {report && (
        <PDFViewer report={report} dnsLookupWarnings={dnsLookupWarnings} />
      )}
    </div>
  );
}
