import { useState } from "react";
import { Title } from "../components/Title.jsx";
import { fetchAllDnsRecords } from "../services/dnsService.js";
import { fetchRdapData } from "../services/rdapService.js";
import { fetchSubdomains } from "../services/subdomainService.js";
import { fetchCertificates } from "../services/certificateService.js";
import { DomainSearchBar } from "../components/DomainSearchBar.jsx";

function MainSearch() {
  //state for storing DNS, RDAP, subdomain, and certificate results
  const [dnsResults, setDnsResults] = useState({});
  const [rdapResults, setRdapResults] = useState(null);
  const [subdomainResults, setSubdomainResults] = useState([]);
  const [certificateResults, setCertificateResults] = useState([]);

  const handleSearch = async (domain) => {
    //handle the search form submission

    //reset state before performing a new search
    setDnsResults({});
    setRdapResults({});
    setSubdomainResults([]);
    setCertificateResults([]);
    console.clear();

    try {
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
