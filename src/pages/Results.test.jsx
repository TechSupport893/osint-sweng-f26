import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router";
import Results from "./Results";

vi.mock("@react-pdf/renderer", () => ({
  Document: ({ children }) => <div>{children}</div>,
  Page: ({ children }) => <div>{children}</div>,
  Text: ({ children }) => <span>{children}</span>,
  View: ({ children }) => <div>{children}</div>,
  PDFViewer: ({ children }) => <div data-testid="pdf-viewer">{children}</div>,
  StyleSheet: {
    create: (styles) => styles,
  },
  Font: {
    registerHyphenationCallback: vi.fn(),
  },
}));

describe("Results Integration Tests", () => {
  it("renders a message when no report has been selected", () => {
    render(
      <MemoryRouter>
        <Results />
      </MemoryRouter>,
    );

    expect(screen.getByText("Results Report", { selector: "#title" })).toBeInTheDocument();
    expect(screen.getByText("No report selected. Run a search first.")).toBeInTheDocument();
  });

  it("loads the selected report and renders its values in the PDF viewer", async () => {
    const report = {
      report_id: 7,
      date_time_created: "2026-11-17 20:00:00",
      domain_information: {
        domain_information_id: 11,
        website_name: "example.com",
        registration_date: "2020-01-01",
        expiration_date: "2027-01-01",
        statuses: ["active"],
        name_servers: ["ns1.example.com"],
      },
      latency: { average_ping: 12 },
      registrar_information: { name: "Example Registrar" },
      ssl_certificates: [],
      subdomains: ["api.example.com"],
      dns_records: {
        A: [{ ipv4_address: "93.184.216.34", ttl: 300 }],
      },
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({ success: true, report }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter
        initialEntries={[{ pathname: "/results", state: { reportId: 7 } }]}
      >
        <Results />
      </MemoryRouter>,
    );

    expect(await screen.findByTestId("pdf-viewer")).toBeInTheDocument();
    expect(screen.getByText("example.com")).toBeInTheDocument();
    expect(screen.getByText("Record 1: 93.184.216.34")).toBeInTheDocument();
    expect(screen.getByText("Domain Information ID")).toBeInTheDocument();

    const pdfText = screen.getByTestId("pdf-viewer").textContent;
    expect(pdfText).not.toContain("Report ID");
    const sectionOrder = [
      "Domain Information",
      "Latency",
      "SSL Certificate",
      "NS Record",
      "Registrar Information",
      "Subdomain",
      "MX Record",
      "DKIM Record",
      "AAAA Record",
      "A Record",
      "SPF Record",
      "DMARC Record",
    ];
    const sectionPositions = sectionOrder.map((section) =>
      pdfText.indexOf(section),
    );
    expect(
      sectionPositions.every(
        (position, index) =>
          position >= 0 &&
          (index === 0 || position > sectionPositions[index - 1]),
      ),
    ).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("get_report.php?report_id=7"),
      expect.objectContaining({ headers: { Accept: "application/json" } }),
    );
    vi.unstubAllGlobals();
  });

  it("reports the status when get_report.php returns HTML", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        headers: { get: () => "text/html" },
        text: async () => "<br /><b>PHP fatal error</b>",
      }),
    );

    render(
      <MemoryRouter
        initialEntries={[{ pathname: "/results", state: { reportId: 7 } }]}
      >
        <Results />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(
        "The report endpoint returned invalid JSON (HTTP 500). Check the console for the PHP response.",
      ),
    ).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
