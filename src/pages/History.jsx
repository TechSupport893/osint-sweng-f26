import { useEffect, useState } from "react";
import { HistoryForm } from "../components/HistoryForm.jsx";
import { Title } from "../components/Title.jsx";
import Alert from "../components/Alert.jsx";

function History() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const baseUrl = `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}`;

  useEffect(() => {
    const controller = new AbortController();

    const fetchReports = async () => {
      try {
        const response = await fetch(
          `${baseUrl}/src/pages/private/get_reports.php`,
          {
            headers: { Accept: "application/json" },
            credentials: "same-origin",
            signal: controller.signal,
          },
        );
        const data = await response.json();

        if (!response.ok || !data.success || !Array.isArray(data.reports)) {
          throw new Error(data.message || "Failed to load report history.");
        }

        setReports(data.reports);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          console.error("Error fetching report history:", fetchError);
          setError(fetchError.message || "Unable to load report history.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReports();
    return () => controller.abort();
  }, [baseUrl]);

  return (
    <>
      <div className="body" /*container with title, history form and footer*/>
        <Title>History</Title>
        {loading && <p role="status">Loading reports...</p>}
        {!loading && error && (
          <Alert type="error" name="History unavailable" description={error} />
        )}
        {!loading && !error && <HistoryForm reports={reports} />}
      </div>
    </>
  );
}

export default History;