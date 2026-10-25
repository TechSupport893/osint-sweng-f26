import { useState } from "react";
import { NavBar } from "./components/NavBar.jsx";
import { Title } from "./components/Title.jsx";
import { Footer } from "./components/Footer.jsx";
import heroBg from "./assets/hero.jpg";
import { fetchAllDnsRecords } from "./services/dnsService.js";
import { fetchRdapData } from "./services/rdapService.js";
import { fetchSubdomains } from "./services/subdomainService.js";
import { fetchCertificates } from "./services/certificateService.js";

function App() {
  const [input, setInput] = useState("");
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  //state for storing DNS, RDAP, subdomain, and certificate results
  const [dnsResults, setDnsResults] = useState({});
  const [rdapResults, setRdapResults] = useState(null);
  const [subdomainResults, setSubdomainResults] = useState([]);
  const [certificateResults, setCertificateResults] = useState([]);

  const handleKeyDown = (event) => {
    //handle Key Press event for the input field
    if (
      event.key === "Enter" && //if user presses Enter key
      !input.includes(" ") && //and the domain does not contain spaces
      input.includes(".") && //and the domain contains a dot
      input !== "" //and the domain is not empty
    ) {
      document.getElementById("searchBtn").click();
    }
  };

  const handleSearch = async (event) => {
    //handle the search form submission
    event.preventDefault();

    //reset state before performing a new search
    setDomain(input.trim());
    setInput("");
    setLoading(true);
    setError("");
    setDnsResults({});
    setRdapResults({});
    setSubdomainResults([]);
    setCertificateResults([]);
    console.clear();

    try {
      const totalResults = await Promise.all([ //synchronously fetch all results for DNS, RDAP, subdomains, and certificates
        fetchAllDnsRecords(input.trim()),
        fetchRdapData(input.trim()),
        fetchSubdomains(input.trim()),
        fetchCertificates(input.trim()),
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
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed top-0 z-50">
        <NavBar />
      </div>

      <div className="body flex min-h-screen flex-col gap-10 pt-[max(10vh,3rem)] pb-10">
        <div
          id="title-container"
          className=" h-40 flex items-center justify-center"
          style={{
            backgroundImage: `url(${heroBg})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
          }}
        >
          <Title>Domain Recon OSINT Tool</Title>
        </div>

        <form
          onSubmit={(e) => handleSearch(e)}
          id="searchForm"
          className="flex justify-center p-4 gap-4"
        >
          <input
            disabled={loading}
            type="text"
            placeholder="Search domain..."
            className="border rounded-2xl px-2  h-[8vh] w-[50vw]"
            onChange={(e) => setInput(e.target.value)}
            value={input}
            onKeyDown={handleKeyDown}
          ></input>
          <button
            id="searchBtn"
            type="submit"
            disabled={input.includes(" ") || !input || !input.includes(".")}
            className={`border bg-background-2 rounded-2xl px-2  text-lg text-bold ${input.includes(" ") || !input.includes(".") || !input ? "cursor-not-allowed" : "cursor-pointer"}`}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
        {error && <p>{error}</p>}
      </div>

      <Footer />
    </>
  );
}

export default App;
