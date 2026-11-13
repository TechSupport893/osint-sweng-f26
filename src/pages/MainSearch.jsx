import { useState } from "react";
import { Title } from "../components/Title.jsx";
import { fetchAllDnsRecords } from "../services/dnsService.js";
import { fetchRdapData } from "../services/rdapService.js";
import { fetchSubdomains } from "../services/subdomainService.js";
import { fetchCertificates } from "../services/certificateService.js";
import { DomainSearchBar } from "../components/DomainSearchBar.jsx";

function MainSearch() {
  const host = window.location.host;
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";

  // Creates the base URL using the current host and branch.
  const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

  const handleSearch = async (domain) => {
    //handle the search form submission
    console.clear();
    //reset state before performing a new search
    setDnsResults({});
    setRdapResults({});
    setSubdomainResults([]);
    setCertificateResults([]);
    const response = await fetch(`${BASE_URL}/private/search.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ domain }),
    });


    try {
      const totalResults = await Promise.all([
        //synchronously fetch all results for DNS, RDAP, subdomains, and certificates
        fetchAllDnsRecords(domain),
        fetchRdapData(domain),
        fetchSubdomains(domain),
        fetchCertificates(domain),
      ]);

      //log the results to the console for debugging purposes
      console.log(`DNS results:`, totalResults[0]);
      console.log(`RDAP results:`, totalResults[1]);
      console.log(`Passive Subdomain Enumeration results:`, totalResults[2]);
      console.log(`Certificates results:`, totalResults[3]);
    } catch (err) {
      console.error(err.message);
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
      </div>
    </>
  );
}

export default MainSearch;
