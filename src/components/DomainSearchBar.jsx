import { useState } from "react";
import { Pressable } from "./Pressable.jsx";

export function DomainSearchBar({ handleSearch }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !input.includes(" ") &&
      input.includes(".") &&
      input !== ""
    ) {
      event.preventDefault();
      handleSubmit(event);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) {
      return;
    }

    setLoading(true);
    try {
      await handleSearch(input.trim());
      setInput("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      id="searchForm"
      className="flex justify-center p-4 gap-4"
    >
      <input
        data-testid="domain-input"
        disabled={loading}
        type="text"
        placeholder="Search domain..."
        className="border rounded-2xl px-2  h-[8vh] w-[50vw]"
        onChange={(e) => setInput(e.target.value)}
        value={input}
        onKeyDown={handleKeyDown}
      ></input>
      <Pressable
        className="searchBtn"
        onClick={(e) => handleSubmit(e)}
        disabled={
          loading || input === "" || input.includes(" ") || !input.includes(".")
        }
      >
        {loading ? "Searching..." : "Search"}
      </Pressable>
    </form>
  );
}


