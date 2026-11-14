import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import MainSearch from "./MainSearch";

describe("MainSearch Integration Tests", () => {

  it("renders the title", () => {

    render(
      <MainSearch />
    );

    expect(
      screen.getByText("Kognosint", { selector: "#title" })
    ).toBeInTheDocument();

  });

  it("renders the description", () => {
    render(
      <MainSearch />
    );

    expect(
      screen.getByText(/A tool that takes a domain/i)
    ).toBeInTheDocument();
  });

  it("renders the search input", () => {
    render(
      <MainSearch />
    );

    expect(
      screen.getByPlaceholderText("Search domain...")
    ).toBeInTheDocument();
  });

});
