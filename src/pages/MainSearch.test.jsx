import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import { fetchRdapData } from "../services/rdapService.js";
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

  it("continues to the report if session logging returns PHP markup", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        text: async () => "<br /><b>PHP Warning</b>",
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
          <Route path="/results" element={<p>Report results loaded</p>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByTestId("domain-input"), {
      target: { value: "example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("Report results loaded")).toBeInTheDocument();
  });

  it("shows a visible error when saving the report fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify({ message: "Search logged." }),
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

  it("identifies which data lookup returned invalid JSON", async () => {
    vi.mocked(fetchRdapData).mockRejectedValueOnce(
      new Error(`Unexpected token '<', "<br /><b>"... is not valid JSON`),
    );
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({ message: "Search logged." }),
    });
    vi.stubGlobal("fetch", fetchMock);

    renderMainSearch();
    fireEvent.change(screen.getByTestId("domain-input"), {
      target: { value: "example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(
      await screen.findByText(/RDAP lookup failed: Unexpected token/),
    ).toBeInTheDocument();
  });

});
