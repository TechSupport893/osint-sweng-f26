import { render, screen } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router";
import History from "./History";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("History Integration Tests", () => {
  it("renders the title", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, reports: [] }),
      }),
    );

    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    expect(screen.getByText("History", { selector: "#title" })).toBeInTheDocument();
  });

  it("renders the history form and its empty state", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, reports: [] }),
      }),
    );

    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    expect(await screen.findByTestId("history-form")).toBeInTheDocument();
    expect(screen.getByText("No previous reports found.")).toBeInTheDocument();
  });

  it("renders the user's previous reports as links", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          reports: [
            {
              id: 8,
              path: "/results?report_id=8",
              domain: "example.com",
              generatedAt: "2026-11-19T10:00:00",
              requestedBy: "Tyler User",
            },
          ],
        }),
      }),
    );

    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    expect(await screen.findByText("example.com")).toBeInTheDocument();
    expect(screen.getByText("Tyler User")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/results?report_id=8",
    );
  });

  it("shows a clear error if report history cannot be loaded", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          success: false,
          message: "You must be logged in to view report history.",
        }),
      }),
    );

    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText("You must be logged in to view report history."),
    ).toBeInTheDocument();
  });
});
