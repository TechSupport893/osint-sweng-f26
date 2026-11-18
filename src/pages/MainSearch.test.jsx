import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router";
import MainSearch from "./MainSearch";

const renderMainSearch = () =>
  render(
    <MemoryRouter>
      <MainSearch />
    </MemoryRouter>,
  );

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

});
