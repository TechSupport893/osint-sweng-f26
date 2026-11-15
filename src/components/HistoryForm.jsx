import { useState } from "react";
import { Link } from "react-router-dom";

export function HistoryForm({ reports = [] }) {
  const [searchDomain, setSearchDomain] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Sort reports by generation date (newest first).
  const sortedReports = [...reports].sort(
    (a, b) => new Date(b.generatedAt) - new Date(a.generatedAt)
  );

  // Filter reports dynamically based on the domain name.
  const filteredReports = sortedReports.filter((report) =>
    report.domain.toLowerCase().includes(searchDomain.toLowerCase())
  );

  // Display a maximum of 20 reports per page.
  const reportsPerPage = 20;
  const totalPages = Math.ceil(filteredReports.length / reportsPerPage);

  const startIndex = (currentPage - 1) * reportsPerPage;
  const displayedReports = filteredReports.slice(
    startIndex,
    startIndex + reportsPerPage
  );

  return (
    <div
      data-testid="history-form"
      id="history"
      className="flex flex-col shrink-0 p-4 gap-4 border border-background-2 rounded-2xl border-2 w-full max-w-3xl mx-auto items-start"
    >
      {/* Search input for filtering reports by domain */}
      <label
        data-testid="history-search-label"
        htmlFor="history-search"
        className="text-secondary font-bold"
      >
        Search Domain
      </label>

      <input
        data-testid="history-search"
        id="history-search"
        type="text"
        placeholder="Enter a domain name..."
        value={searchDomain}
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
        onChange={(event) => {
          setSearchDomain(event.target.value);
          setCurrentPage(1);
        }}
      />

      {/* List of previously generated reports */}
      <div
        data-testid="history-report-list"
        className="flex flex-col gap-3 w-full"
      >
        {displayedReports.length > 0 ? (
          displayedReports.map((report) => (
            <div
              key={report.id}
              className="border border-background-2 rounded-lg p-3 w-full"
            >
              <Link
                to={report.path}
                className="text-[#0099cb] hover:underline font-bold"
              >
                {report.domain}
              </Link>

              <p className="text-sm text-gray-500">
                Generated: {new Date(report.generatedAt).toLocaleString()}
              </p>
            </div>
          ))
        ) : (
          <p className="text-gray-500">
            No reports found.
          </p>
        )}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 w-full">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="border rounded-lg px-3 py-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <p>
            Page {currentPage} of {totalPages}
          </p>

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="border rounded-lg px-3 py-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
