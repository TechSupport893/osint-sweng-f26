import { useState } from "react";
import { Title } from "../components/Title.jsx";
import { fetchAllDnsRecords } from "../services/dnsService.js";
import { fetchRdapData } from "../services/rdapService.js";
import { fetchSubdomains } from "../services/subdomainService.js";
import { fetchCertificates } from "../services/certificateService.js";
import { DomainSearchBar } from "../components/DomainSearchBar.jsx";
import Alert from "../components/Alert.jsx";
import { useNavigate } from "react-router";

const lookupWithFallback = async (name, lookup, fallback) => {
  try {
    return { data: await lookup(), error: null };
  } catch (lookupError) {
    console.error(`${name} lookup failed:`, lookupError);
    const message =
      lookupError instanceof Error && lookupError.message
        ? lookupError.message
        : typeof lookupError === "string" && lookupError
          ? lookupError
          : `${name} lookup failed.`;
    return {
      data: fallback,
      error: message,
    };
  }
};

function MainSearch() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const host = window.location.host;
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";

  const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

  const handleSearch = async (domain) => {
    setError("");

    try {
      const dnsLookup = await lookupWithFallback(
        "DNS",
        () => fetchAllDnsRecords(domain),
        {},
      );

      console.log(
        "[DELETE WHEN DEBUGGING IS COMPLETED] DNS Lookup data:",
        dnsLookup,
      );
      console.log(typeof dnsLookup);

      const [rdapLookup, subdomainLookup, certificateLookup] =
        await Promise.all([
          lookupWithFallback("RDAP", () => fetchRdapData(domain), {}),
          lookupWithFallback("Subdomains", () => fetchSubdomains(domain), []),
          lookupWithFallback(
            "Certificates",
            () => fetchCertificates(domain),
            [],
          ),
        ]);

      const reportData = {
        domain,
        dns_results: dnsLookup.data,
        rdap_results: rdapLookup.data,
        subdomain_results: subdomainLookup.data,
        certificate_results: certificateLookup.data,
      };
      // Check if DNS lookup failed with "domain does not exist" error
      if (reportData.dns_results.A.error === "Domain does not exist") {
        throw Error("Domain does not exist.");
      }
      const lookupWarnings = Object.fromEntries(
        Object.entries(reportData.dns_results)
          .filter(([, result]) => result.error)
          .map(([type, result]) => [type, result.error]),
      );
      for (const [name, lookup] of [
        ["DNS", dnsLookup],
        ["RDAP", rdapLookup],
        ["Subdomains", subdomainLookup],
        ["Certificates", certificateLookup],
      ]) {
        if (lookup.error) {
          lookupWarnings[name] = lookup.error;
        }
      }
      // Send report data to PHP
      if (!error) {
        const response = await fetch(`${BASE_URL}/private/save_report.php`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify(reportData),
        });

        const responseText = await response.text();

        console.log("Save report URL:", `${BASE_URL}/private/save_report.php`);
        console.log("HTTP status:", response.status);
        console.log("Raw PHP response:", responseText);

        let result;

        try {
          result = JSON.parse(responseText);
        } catch (error) {
          throw new Error(
            `PHP returned invalid JSON. HTTP ${response.status}. Check the Raw PHP response in the console.`,
            { cause: error },
          );
        }

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to save the report.");
        }

        console.log("Report saved successfully:", result);
        navigate("/results", {
          state: { reportId: result.report_id, lookupWarnings },
        });
      }
    } catch (searchError) {
      console.error("Search or report saving failed:", searchError);
      setError(searchError.message || "The search failed. Please try again.");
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
