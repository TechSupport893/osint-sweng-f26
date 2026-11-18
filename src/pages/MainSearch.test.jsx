import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { fetchAllDnsRecords } from "../services/dnsService.js";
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
  return <p>{JSON.stringify(state?.dnsLookupWarnings)}</p>;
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
