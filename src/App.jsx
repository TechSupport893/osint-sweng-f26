import { useState, useEffect } from "react";
import axios from "axios";
import { NavBar } from "./components/NavBar.jsx";
import { Title } from "./components/Title.jsx";
import { Footer } from "./components/Footer.jsx";
import heroBg from "./assets/hero.jpg";

function App() {
  const [input, setInput] = useState("");
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [aRecords, setARecords] = useState([]);
  const [quadRecords, setQuadRecords] = useState([]);
  const [MXRecords, setMXRecords] = useState([]);
  const [NSRecords, setNSRecords] = useState([]);
  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" && //if user presses Enter key
      !input.includes(" ") && //and the domain does not contain spaces
      input.includes(".") && //and the domain contains a dot
      input !== "" //and the domain is not empty
    ) {
      document.getElementById("searchBtn").click();
    }
  };

  const fetchARecords = async (domain) => {
    try {
      const aResponse = await axios.get("https://dns.google/resolve", {
        params: {
          name: domain,
          type: "A",
        },
        timeout: 5000,
      });
      if (aResponse.status !== 200) {
        throw new Error(`DNS lookup failed with code: ${aResponse.status}`);
      }
      setARecords(aResponse.data.Answer ?? []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to retrieve DNS A records.");
    }
  };

  const fetchQuadRecords = async (domain) => {
    try {
      const quadResponse = await axios.get("https://dns.google/resolve", {
        params: {
          name: domain.trim(),
          type: "AAAA",
        },
        timeout: 5000,
      });
      if (quadResponse.status !== 200) {
        throw new Error(`DNS lookup failed with code: ${quadResponse.status}`);
      }
      setQuadRecords(quadResponse.data.Answer ?? []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to retrieve DNS AAAA records.");
    }
  };

  const fetchMXRecords = async (domain) => {
    try {
      const mxResponse = await axios.get("https://dns.google/resolve", {
        params: {
          name: domain.trim(),
          type: "MX",
        },
        timeout: 5000,
      });
      if (mxResponse.status !== 200) {
        throw new Error(`DNS lookup failed with code: ${mxResponse.status}`);
      }
      setMXRecords(mxResponse.data.Answer ?? []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to retrieve DNS MX records.");
    }
  };

  const fetchNSRecords = async (domain) => {
    try {
      const nsResponse = await axios.get("https://dns.google/resolve", {
        params: {
          name: domain.trim(),
          type: "NS",
        },
        timeout: 5000,
      });
      if (nsResponse.status !== 200) {
        throw new Error(`DNS lookup failed with code: ${nsResponse.status}`);
      }
      setNSRecords(nsResponse.data.Answer ?? []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to retrieve DNS NS records.");
    }
  };

  const handleSearch = async (event) => {
    setDomain(input);
    setInput("");
    setLoading(true);
    setError("");
    setARecords([]);
    setQuadRecords([]);
    setMXRecords([]);
    event.preventDefault();

    await fetchARecords(input);
    await fetchQuadRecords(input);
    await fetchMXRecords(input);
    await fetchNSRecords(input);
    setLoading(false);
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
        {domain && (
          <div id="results" className=" flex flex-col gap-4 justify-center">
            <p>{`${aRecords.length} IPV4 Address${aRecords.length !== 1 ? "es" : ""} Linked to "${domain}"`}</p>
            <ul>
              {aRecords.map((record, index) => {
                return <li key={index}>{`${index + 1}: ${record.data}`}</li>;
              })}
            </ul>
            <br />
            <p>{`${quadRecords.length} IPV6 Address${quadRecords.length !== 1 ? "es" : ""} Linked to "${domain}"`}</p>
            <ul>
              {quadRecords.map((record, index) => {
                return <li key={index}>{`${index + 1}: ${record.data}`}</li>;
              })}
            </ul>
            <br />
            <p>{`${MXRecords.length} MX Record${MXRecords.length !== 1 ? "s" : ""} Linked to "${domain}"`}</p>
            <ul>
              {MXRecords.map((record, index) => {
                return <li key={index}>{`${index + 1}: ${record.data}`}</li>;
              })}
            </ul>
            <br />
            <p>{`${NSRecords.length} NS Record${NSRecords.length !== 1 ? "s" : ""} Linked to "${domain}"`}</p>
            <ul>
              {NSRecords.map((record, index) => {
                return <li key={index}>{`${index + 1}: ${record.data}`}</li>;
              })}
            </ul>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default App;
