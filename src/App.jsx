import { useState } from "react";
import { NavBar } from "./components/NavBar.jsx";
import { Title } from "./components/Title.jsx";
import { Footer } from "./components/Footer.jsx";
import heroBg from "./assets/hero.jpg";
import "./App.css";

function App() {
  const [domain, setDomain] = useState("");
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

        <div id="search" className="flex justify-center p-4 gap-4">
          <input
            type="text"
            placeholder="Search domain..."
            className="border rounded-2xl px-2  h-[8vh] w-[50vw]"
            onChange={(e) => setDomain(e.target.value)}
          ></input>
          <button
            disabled={domain === ""}
            onClick={() =>
              alert(`Gathering domain information for ${domain}...`)
            }
            className={`border bg-background-2 rounded-2xl px-2  text-lg text-bold ${domain === "" ? "cursor-not-allowed" : "cursor-pointer"}`}
          >
            Search
          </button>
        </div>
      </div>

      <Footer></Footer>
    </>
  );
}

export default App;
