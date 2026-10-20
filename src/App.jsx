import { useState, useEffect } from "react";
import axios from "axios";
import { NavBar } from "./components/NavBar.jsx";
import { Title } from "./components/Title.jsx";
import { Footer } from "./components/Footer.jsx";
import heroBg from "./assets/hero.jpg";

function App() {
  const [domain, setDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [records, setRecords] = useState([]);

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !(domain.includes(" ") || domain === "") &&
      domain.includes(".")
    ) {
      document.getElementById("searchBtn").click();
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    console.log("search initiated");

    try {
      const response = await axios.get("https://dns.google/resolve", {
        params: {
          name: domain.trim(),
          type: "A",
        },
        timeout: 5000,
      });
      if (response.data.Status !== 0) {
        throw new Error(`DNS lookup failed with code: ${response.data.Status}`);
      }
      setRecords(response.data.Answer ?? []);
    } catch (err) {
      console.error(err);
      setError(error.message || "Failed to retrieve DNS records.");
    } finally {
      setLoading(false);
    }

    console.log(records);
  };

  return (
    <>
      <div className="fixed top-0 z-50">
        <NavBar />
      </div>

      <div className="body flex h-screen flex-col gap-10 pt-[max(10vh,3rem)]">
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
            type="text"
            placeholder="Search domain..."
            className="border rounded-2xl px-2  h-[8vh] w-[50vw]"
            onChange={(e) => setDomain(e.target.value)}
            onKeyDown={handleKeyDown}
          ></input>
          <button
            id="searchBtn"
            type="submit"
            disabled={domain.includes(" ") || !domain || !domain.includes(".")}
            className={`border bg-background-2 rounded-2xl px-2  text-lg text-bold ${domain.includes(" ") || !domain.includes(".") || !domain ? "cursor-not-allowed" : "cursor-pointer"}`}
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
