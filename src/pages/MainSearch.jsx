import { Title } from "../components/Title.jsx";
import { fetchAllDnsRecords } from "../services/dnsService.js";
import { fetchRdapData } from "../services/rdapService.js";
import { fetchSubdomains } from "../services/subdomainService.js";
import { fetchCertificates } from "../services/certificateService.js";
import { DomainSearchBar } from "../components/DomainSearchBar.jsx";
import { useState } from "react";
import Alert from "../components/Alert.jsx";

function MainSearch() {
  //state for storing DNS, RDAP, subdomain, and certificate results
  const [dnsResults, setDnsResults] = useState({});
  const [rdapResults, setRdapResults] = useState(null);
  const [subdomainResults, setSubdomainResults] = useState([]);
  const [certificateResults, setCertificateResults] = useState([]);
  const [isValid, setIsValid] = useState(null);
  const [message, setMessage] = useState(null);

  // creating a base url with the current branch
  const host = window.location.host;
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";
  const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

  const handleSearch = async (domain) => {
    //handle the search form submission
    console.clear();

    const search = async () => {
      const totalResults = await Promise.all([
        //synchronously fetch all results for DNS, RDAP, subdomains, and certificates
        fetchAllDnsRecords(domain),
        fetchRdapData(domain),
        fetchSubdomains(domain),
        fetchCertificates(domain),
      ]);
      //store the results in the respective state variables
      setDnsResults(totalResults[0]);
      setRdapResults(totalResults[1]);
      setSubdomainResults(totalResults[2]);
      setCertificateResults(totalResults[3]);

      const reportData = {
        domain: domain,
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

      console.log(
        "Save report URL:",
        `${BASE_URL}/src/pages/private/save_report.php`,
      );
      console.log("HTTP status:", response.status);
      console.log("Raw PHP response:", responseText);

      let result;

      try {
        result = JSON.parse(responseText);
      } catch (error) {
        throw new Error(
          `PHP returned invalid JSON. HTTP ${response.status}. Check the Raw PHP response in the console.`,
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save report");
      }

      console.log("Report saved successfully:", result);
    };

    const status = await fetch(
      `${BASE_URL}/src/pages/private/validate_domain.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({ domain }),
      },
    );
    const statusJson = await status.json();
    if (!status.ok || !statusJson.success) {
      setIsValid(false);
      setMessage(statusJson.message);
    } else {
      setIsValid(true);
      setMessage(statusJson.message);
      await search();
    }
  };

  return (
    <>
      <div className="body items-center">
        <Title>Kognosint</Title>

        <div className="w-[50%]">
          <p className="text-left">
            {
              "> A tool that takes a domain and produces an attack-surface report built entirely from public data"
            }
          </p>
          <DomainSearchBar handleSearch={(input) => handleSearch(input)} />
        </div>
        {isValid === false && (
          <Alert type="error" name="Error" description={message} />
        )}
      </div>
    </>
  );
}

export default MainSearch;
