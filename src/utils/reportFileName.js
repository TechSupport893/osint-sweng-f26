export const getReportFileName = (report) => {
  const domain = String(report?.domain_information?.website_name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  return `osint_report${domain ? `_${domain}` : ""}.pdf`;
};
