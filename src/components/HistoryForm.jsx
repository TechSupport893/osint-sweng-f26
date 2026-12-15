import { useState } from "react";
import { Link } from "react-router";

export function HistoryForm({ reports = [] }) {
  const [currentPage, setCurrentPage] = useState(1);

  // Sort reports by generation date (newest first).
  const sortedReports = [...reports].sort(
    (a, b) => new Date(b.generatedAt) - new Date(a.generatedAt),
  );

  // Display a maximum of 20 reports per page.
  const reportsPerPage = 20;
  const totalPages = Math.ceil(sortedReports.length / reportsPerPage);

  const startIndex = (currentPage - 1) * reportsPerPage;

  const displayedReports = sortedReports.slice(
    startIndex,
    startIndex + reportsPerPage,
  );

  // Format report generation date.
  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-GB").replaceAll("/", ".");
  }

  return (
    <div
      data-testid="history-form"
      id="history"
      className="mx-auto flex w-4/5 flex-col items-center justify-center gap-4"
    >
      {/* Report history container */}
      <div
        data-testid="history-report-list"
        className="flex-col items-center border-2 border-[#0099cb] rounded-md w-full h-[360px] mx-auto overflow-hidden"
      >
        {/* Column headings */}
        <div className="grid grid-cols-3 border-b border-[#0099cb] py-3 text-secondary font-bold text-lg text-center">
          <span>Domain</span>
          <span>Date</span>
          <span>Requested By</span>
        </div>

        {/* Previous reports */}
        <div className="overflow-y-auto h-[calc(100%-52px)]">
          {displayedReports.length > 0 ? (
            displayedReports.map((report) => (
              <Link
                key={report.id}
                to={report.path}
                className="grid grid-cols-3 items-center text-center py-3 border-b border-background-2 hover:bg-background-2 transition-colors"
              >
                <span className="text-secondary font-bold">
                  {report.domain}
                </span>

                <span className="text-secondary font-bold">
                  {formatDate(report.generatedAt)}
                </span>

                <span className="text-secondary font-bold">
                  {report.requestedBy}
                </span>
              </Link>
            ))
          ) : (
            <p className="text-center text-secondary p-4">
              No previous reports found.
            </p>
          )}
        </div>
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
