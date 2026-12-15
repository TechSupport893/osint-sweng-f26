import { useState } from "react";
import { Pressable } from "./Pressable.jsx";

export function DomainSearchBar({ handleSearch }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleKeyDown = (event) => {
    //handle Key Press event for the input field
    if (
      event.key === "Enter" && //if user presses Enter key
      !input.includes(" ") && //and the domain does not contain spaces
      input.includes(".") && //and the domain contains a dot
      input !== "" //and the domain is not empty
    ) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    await handleSearch(input.trim());
    setInput("");
    setLoading(false);
  };

  const disabled =
    loading || input === "" || input.includes(" ") || !input.includes(".");

  return (
    <>
      <form
        onSubmit={(e) => handleSubmit(e)}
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
          styles={`border bg-background-2 rounded-2xl px-4  text-lg text-bold ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          onClick={() => {
            handleSubmit();
          }}
          disabled={disabled}
        >
          {loading ? "Searching..." : "Search"}
        </Pressable>
      </form>
      {loading && (
        <p role="status">Generating report, this may take a few seconds...</p>
      )}
    </>
  );
}
