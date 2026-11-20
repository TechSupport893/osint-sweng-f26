import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router";
import History from "./History";

describe("History Integration Tests", () => {
  it("renders the title", () => {
    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    expect(screen.getByText("History", { selector: "#title" })).toBeInTheDocument();
  });

  it("renders the history form and its empty state", () => {
    render(
      <MemoryRouter>
        <History />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("history-form")).toBeInTheDocument();
    expect(screen.getByText("No previous reports found.")).toBeInTheDocument();
  });
});
