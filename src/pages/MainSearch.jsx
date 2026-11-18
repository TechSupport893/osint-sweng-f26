import { useState } from "react";
import { Title } from "../components/Title.jsx";
import { fetchAllDnsRecords } from "../services/dnsService.js";
import { fetchRdapData } from "../services/rdapService.js";
import { fetchSubdomains } from "../services/subdomainService.js";
import { fetchCertificates } from "../services/certificateService.js";
import { DomainSearchBar } from "../components/DomainSearchBar.jsx";
import Alert from "../components/Alert.jsx";
import { useNavigate } from "react-router";

function MainSearch() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  const BASE_URL = `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}`;

  const handleSearch = async (domain) => {
    setError("");

    try {
      try {
        const sessionResponse = await fetch(
          `${BASE_URL}/src/pages/private/search.php`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "same-origin",
            body: JSON.stringify({ domain }),
          },
        );
        const responseText = await sessionResponse.text();

        if (!sessionResponse.ok) {
          throw new Error(
            `Search logging failed with HTTP ${sessionResponse.status}.`,
          );
        }

        try {
          console.log("Search result:", JSON.parse(responseText));
        } catch (parseError) {
          console.warn("Search logging returned invalid JSON.", parseError);
        }
      } catch (loggingError) {
        console.warn("Unable to log search activity.", loggingError);
      }

      const runLookup = async (name, lookup) => {
        try {
          return await lookup(domain);
        } catch (lookupError) {
          throw new Error(
            `${name} lookup failed: ${lookupError.message || String(lookupError)}`,
            { cause: lookupError },
          );
        }
      };

      const totalResults = await Promise.all([
        runLookup("DNS", fetchAllDnsRecords),
        runLookup("RDAP", fetchRdapData),
        runLookup("Subdomain", fetchSubdomains),
        runLookup("Certificate", fetchCertificates),
      ]);

      const reportData = {
        domain,
        dns_results: totalResults[0],
        rdap_results: totalResults[1],
        subdomain_results: totalResults[2],
        certificate_results: totalResults[3],
      };

      // Send report data to PHP
      const response = await fetch(
        `${BASE_URL}/src/pages/private/save_report.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify(reportData),
        },
      );

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch (error) {
        throw new Error(
          `The report service returned invalid JSON (HTTP ${response.status}).`,
          { cause: error },
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save the report.");
      }

      console.log("Report saved successfully:", result);
      navigate("/results", { state: { reportId: result.report_id } });
    } catch (searchError) {
      console.error("Search or report saving failed:", searchError);
      setError(
        searchError.message ||
          "The search failed. Please try again.",
      );
    }
  };

  return (
    <div className="body items-center">
      <Title>Kognosint</Title>

      <div className="w-[50%]">
        <p className="text-left">
          {
            "> A tool that takes a domain and produces an attack-surface report built entirely from public data"
          }
        </p>
        <DomainSearchBar handleSearch={handleSearch} />
        {error && (
          <Alert type="error" name="Search failed" description={error} />
        )}
      </div>
    </div>
  );
}

export default MainSearch;
