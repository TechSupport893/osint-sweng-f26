import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router";
import Results from "./Results";
import { getReportFileName } from "../utils/reportFileName.js";

vi.mock("@react-pdf/renderer", () => ({
  Document: ({ children }) => <div>{children}</div>,
  Page: ({ children }) => <div>{children}</div>,
  Text: ({ children, style }) => (
    <span data-pdf-style={JSON.stringify(style)}>{children}</span>
  ),
  View: ({ children }) => <div>{children}</div>,
  PDFViewer: ({ children, title, style }) => (
    <div data-testid="pdf-viewer" title={title} style={style}>
      {children}
    </div>
  ),
  pdf: vi.fn(() => ({
    toBlob: async () => new Blob(["pdf"]),
  })),
  StyleSheet: {
    create: (styles) => styles,
  },
  Font: {
    registerHyphenationCallback: vi.fn(),
  },
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Results Integration Tests", () => {
  it("creates a safe report filename from the website name", () => {
    expect(
      getReportFileName({ domain_information: { website_name: "youtube.com" } }),
    ).toBe("osint_report_youtube_com.pdf");
    expect(getReportFileName({})).toBe("osint_report.pdf");
  });

  it("renders a message when no report has been selected", () => {
    render(
      <MemoryRouter>
        <Results />
      </MemoryRouter>,
    );

    expect(screen.getByText("Results Report", { selector: "#title" })).toBeInTheDocument();
    expect(screen.getByText("No report selected. Run a search first.")).toBeInTheDocument();
  });

  it("caps report record lists at 30 and marks hidden records", async () => {
    const report = {
      report_id: 8,
      domain_information: {
        website_name: "example.com",
        statuses: Array.from({ length: 31 }, (_, index) => `status-${index + 1}`),
      },
      subdomains: Array.from(
        { length: 31 },
        (_, index) => `subdomain-${index + 1}.example.com`,
      ),
      dns_records: {
        A: Array.from({ length: 31 }, (_, index) => ({
          ipv4_address: `192.0.2.${index + 1}`,
        })),
      },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, report }),
      }),
    );

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: "/results", state: { reportId: 8 } },
        ]}
      >
        <Results />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText("Record 30: subdomain-30.example.com"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Record 31: subdomain-31.example.com"),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Record 30: 192.0.2.30")).toBeInTheDocument();
    expect(screen.queryByText("Record 31: 192.0.2.31")).not.toBeInTheDocument();
    expect(screen.getByText("Record 30: status-30")).toBeInTheDocument();
    expect(screen.queryByText("Record 31: status-31")).not.toBeInTheDocument();
    expect(
      screen.getAllByText("(more records hidden for readability)"),
    ).toHaveLength(3);

    vi.unstubAllGlobals();
  });

  it("shows a red notice for domains registered within the past week", async () => {
    const report = {
      report_id: 9,
      domain_information: {
        website_name: "recent.example",
        registration_date: new Date(
          Date.now() - 3 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, report }),
      }),
    );

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: "/results", state: { reportId: 9 } },
        ]}
      >
        <Results />
      </MemoryRouter>,
    );

    const notice = await screen.findByText(
      "Domain registered in the past week",
    );
    expect(JSON.parse(notice.getAttribute("data-pdf-style"))).toMatchObject({
      color: "#CC1818",
    });

    vi.unstubAllGlobals();
  });

  it("loads the selected report and renders its values in the PDF viewer", async () => {
    vi.stubEnv("TZ", "America/Los_Angeles");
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
      subdomains: [
        "api.example.com",
        "www.example.com",
        ...Array.from({ length: 29 }, (_, index) =>
          `subdomain-${index + 3}.example.com`,
        ),
        "subdomain-32.example.com",
      ],
      dns_records: {
        A: [
          { ipv4_address: "93.184.216.34", ttl: 300 },
          { ipv4_address: "203.0.113.1", ttl: 600 },
        ],
        MX: [{ priority: 0, ttl: 3, mail_server: "smtp.example.com" }],
      },
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, report }),
    });
    const NativeURL = globalThis.URL;
    class URLMock extends NativeURL {}
    URLMock.createObjectURL = vi.fn(() => "blob:report");
    URLMock.revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", URLMock);

    const downloadedFileNames = [];
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function () {
        downloadedFileNames.push(this.download);
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/results",
            state: {
              reportId: 7,
              lookupWarnings: { DMARC: "DNS lookup failed with code: 2" },
            },
          },
        ]}
      >
        <Results />
      </MemoryRouter>,
    );

    expect(await screen.findByTestId("pdf-viewer")).toBeInTheDocument();
    expect(screen.getByTestId("pdf-viewer")).toHaveAttribute(
      "title",
      "osint_report_example_com.pdf",
    );
    expect(screen.getByTestId("pdf-viewer")).toHaveStyle({
      width: "100%",
      height: "100%",
    });
    expect(screen.getByTestId("pdf-viewer").parentElement).toHaveClass(
      "w-full",
      "lg:[@media(hover:hover)_and_(pointer:fine)]:max-w-[75vw]",
      "lg:portrait:max-w-[100vw]",
    );
    expect(screen.getByTestId("pdf-viewer").parentElement.parentElement).toHaveClass(
      "w-screen",
      "md:w-full",
    );
    expect(screen.getByText("example.com")).toBeInTheDocument();
    const expectedLocalDate = new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(new Date("2026-11-17T20:00:00Z"));
    expect(screen.getByText(/Date generated:/)).toHaveTextContent(
      `Date generated: ${expectedLocalDate}`,
    );
    expect(screen.getByText("Record 1: 93.184.216.34")).toBeInTheDocument();
    expect(screen.getByText("Record 2: 203.0.113.1")).toBeInTheDocument();
    expect(screen.getAllByText("IPv4 Address")).toHaveLength(1);
    expect(screen.getByText("smtp.example.com")).toBeInTheDocument();
    expect(screen.queryByText("Record 1: smtp.example.com")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Domain registered in the past week"),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Record 1: api.example.com")).toBeInTheDocument();
    expect(screen.getByText("Record 2: www.example.com")).toBeInTheDocument();
    expect(
      screen.getByText("Record 30: subdomain-30.example.com"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Record 31: subdomain-31.example.com"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("(more records hidden for readability)"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Domain")).toHaveLength(1);
    expect(
      screen.getByText("Lookup warnings: DMARC: DNS lookup failed with code: 2"),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", {
        name: "Download osint_report_example_com.pdf",
      }),
    );
    await waitFor(() => {
      expect(downloadedFileNames).toEqual(["osint_report_example_com.pdf"]);
    });

    const pdfText = screen.getByTestId("pdf-viewer").textContent;
    expect(pdfText).not.toContain("Report ID");
    expect(pdfText).not.toContain("Domain Information ID");
    const sectionOrder = [
      "Domain Information",
      "NS Record",
      "A Record",
      "AAAA Record",
      "Registrar Information",
      "Latency",
      "SSL Certificate",
      "Subdomain",
      "MX Record",
      "DKIM Record",
      "SPF Record",
      "DMARC Record",
    ];
    const renderedText = Array.from(
      screen.getByTestId("pdf-viewer").querySelectorAll("span"),
      (element) => element.textContent,
    );
    const sectionPositions = sectionOrder.map((section) =>
      renderedText.indexOf(section),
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
    clickSpy.mockRestore();
    vi.unstubAllGlobals();
  });

});
