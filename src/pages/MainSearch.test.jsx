import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { fetchAllDnsRecords } from "../services/dnsService.js";
import { fetchRdapData } from "../services/rdapService.js";
import { fetchSubdomains } from "../services/subdomainService.js";
import { fetchCertificates } from "../services/certificateService.js";
import { DomainSearchBar } from "../components/DomainSearchBar.jsx";
import MainSearch from "./MainSearch";

vi.mock("../services/dnsService.js", () => ({
  fetchAllDnsRecords: vi.fn().mockResolvedValue({}),
}));
vi.mock("../services/rdapService.js", () => ({
  fetchRdapData: vi.fn().mockResolvedValue({}),
}));
vi.mock("../services/subdomainService.js", () => ({
  fetchSubdomains: vi.fn().mockResolvedValue([]),
}));
vi.mock("../services/certificateService.js", () => ({
  fetchCertificates: vi.fn().mockResolvedValue({}),
}));

const renderMainSearch = () =>
  render(
    <MemoryRouter>
      <MainSearch />
    </MemoryRouter>,
  );

function ResultsRoute() {
  const { state } = useLocation();
  return <p>{JSON.stringify(state?.lookupWarnings)}</p>;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("MainSearch Integration Tests", () => {

  it("renders the title", () => {
    renderMainSearch();

    expect(
      screen.getByText("Kognosint", { selector: "#title" })
    ).toBeInTheDocument();

  });

  it("renders the description", () => {
    renderMainSearch();

    expect(
      screen.getByText(/A tool that takes a domain/i)
    ).toBeInTheDocument();
  });

  it("renders the search input", () => {
    renderMainSearch();

    expect(
      screen.getByPlaceholderText("Search domain...")
    ).toBeInTheDocument();
  });

  it("shows a report generation message while the search is in progress", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ inactive: false }),
      }),
    );
    render(
      <MemoryRouter>
        <DomainSearchBar handleSearch={() => new Promise(() => {})} />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByTestId("domain-input"), {
      target: { value: "example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(
      await screen.findByText(
        "Generating report, this may take a few seconds...",
      ),
    ).toBeInTheDocument();
  });

  it("navigates to the report after it is saved", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Search logged." }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          JSON.stringify({ success: true, report_id: 42 }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<MainSearch />} />
          <Route path="/results" element={<ResultsRoute />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByTestId("domain-input"), {
      target: { value: "example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("{}")).toBeInTheDocument();
  });

  it("passes DNS lookup errors through to the report", async () => {
    vi.mocked(fetchAllDnsRecords).mockResolvedValueOnce({
      DMARC: { records: [], error: "DNS lookup failed with code: 2" },
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Search logged." }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          JSON.stringify({ success: true, report_id: 43 }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<MainSearch />} />
          <Route path="/results" element={<ResultsRoute />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByTestId("domain-input"), {
      target: { value: "example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(
      await screen.findByText(
        '{"DMARC":"DNS lookup failed with code: 2"}',
      ),
    ).toBeInTheDocument();
  });

  it("saves a report with a visible warning when subdomain lookup fails", async () => {
    vi.mocked(fetchSubdomains).mockRejectedValueOnce(
      new Error("Failed to fetch subdomains: Request failed with status code 500"),
    );
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Search logged." }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          JSON.stringify({ success: true, report_id: 44 }),
      });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<MainSearch />} />
          <Route path="/results" element={<ResultsRoute />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByTestId("domain-input"), {
      target: { value: "youtube.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(
      await screen.findByText(
        '{"Subdomains":"Failed to fetch subdomains: Request failed with status code 500"}',
      ),
    ).toBeInTheDocument();

    const reportPayload = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(reportPayload.subdomain_results).toEqual([]);
  });

  it("saves a partial report with warnings when DNS, RDAP, and certificate lookups fail", async () => {
    vi.mocked(fetchAllDnsRecords).mockRejectedValueOnce(
      new Error("DNS service unavailable"),
    );
    vi.mocked(fetchRdapData).mockRejectedValueOnce(
      new Error("RDAP service unavailable"),
    );
    vi.mocked(fetchCertificates).mockRejectedValueOnce(
      new Error("Certificate service unavailable"),
    );
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Search logged." }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          JSON.stringify({ success: true, report_id: 45 }),
      });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<MainSearch />} />
          <Route path="/results" element={<ResultsRoute />} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByTestId("domain-input"), {
      target: { value: "example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(
      await screen.findByText(
        '{"DNS":"DNS service unavailable","RDAP":"RDAP service unavailable","Certificates":"Certificate service unavailable"}',
      ),
    ).toBeInTheDocument();

    const reportPayload = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(reportPayload.dns_results).toEqual({});
    expect(reportPayload.rdap_results).toEqual({});
    expect(reportPayload.certificate_results).toEqual([]);
  });

  it("shows a visible error when saving the report fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Search logged." }),
      })
      .mockResolvedValueOnce({
        ok: false,
        text: async () =>
          JSON.stringify({
            success: false,
            message: "You must be logged in to save a report.",
          }),
      });
    vi.stubGlobal("fetch", fetchMock);

    renderMainSearch();
    fireEvent.change(screen.getByTestId("domain-input"), {
      target: { value: "example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(
      await screen.findByText("You must be logged in to save a report."),
    ).toBeInTheDocument();
  });

});
