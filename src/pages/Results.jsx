import { useMemo, useState } from "react";
import { Title } from "../components/Title";
import { Pressable } from "../components/Pressable";
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { useLocation } from "react-router";
import ReportDocument from "../components/ReportDocument.jsx";
import Alert from "../components/Alert.jsx";
// import { MyDocument } from "../components/PDFViewer.jsx";

// PDF cells can only print text
const show = (v) =>
  v == null ? "--" : typeof v === "object" ? JSON.stringify(v) : String(v);

// object -> {item, value} rows; array -> numbered rows
const toRows = (data) =>
  Array.isArray(data)
    ? data.map((v, i) => ({ item: String(i + 1), value: show(v) }))
    : Object.entries(data ?? {}).map(([k, v]) => ({ item: k, value: show(v) }));

// Reshapes the search results 
const buildReport = (state) => ({
  domain: state.domain,
  requestedBy: "Name", 
  date: new Date().toLocaleDateString(),
  sections: [
    { title: "Registration (RDAP)", rows: toRows(state.rdap) },
    ...Object.entries(state.dns ?? {}).map(([type, val]) => ({
      title: `${type} Record`,
      rows: toRows(val),
    })),
    { title: "Subdomains", rows: toRows(state.subdomains) },
    { title: "Certificate Transparency", rows: toRows(state.certs) },
  ],
});

const sample = {
  domain: "example.com",
  dns: { A: ["93.184.216.34"], MX: ["mail.example.com"] },
  rdap: { registrar: "Example Registrar", expires: "2027-03-11" },
  subdomains: ["api.example.com", "dev.example.com"],
  certs: [{ issuer: "Let's Encrypt", issued: "2026-08-01" }],
};

export default function Results() {
    //const { state } = useLocation();
    const {state: routeState } = useLocation();
    const state = routeState ?? sample;
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState(""); // message shown if export fails
    
    // memoized so the preview doesn't re-render when exporting/error change
    const report = useMemo(() => (state ? buildReport(state) : null), [state]);
    const doc = useMemo(
        () => (report ? <ReportDocument {...report} /> : null),
        [report],
    );


    const handleExport = async () => {
        setExporting(true);
        setError("");
        try {
            const blob = await pdf(doc).toBlob(); // same document the preview shows
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${report.domain}-report.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error("PDF export error: ", err);
            setError("Could not generate the PDF. Please try again.");
        } finally {
            setExporting(false);
        }
    };

    // If opened directly with no search run
    if (!report) {
        return (
        <>
            <div className="body">
                <Title>Results</Title>
                <p>No results yet. Run a search first.</p>
            </div>
        </>
        );
    }

    return (
        <div className="body">
            <Title>Results Report</Title>

            <div className="flex justify-end px-8 py-2">
                <Pressable onPress={handleExport} disabled={exporting}>
                    {exporting ? "Generating..." : "Export as PDF"}
                </Pressable>
            </div>

            {error && <Alert type="error" name="Error" description={error} />}

            <div className="h-[60vh] mx-8 border-2 border-teal-600 bg-white">
                <PDFViewer width="100%" height="100%" showToolbar={false} style={{ border: "none" }}>
                {doc}
                </PDFViewer>
            </div>
        </div>
    );
}