import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router";
import MainLayout from "./MainLayout";
import * as AuthContext from "../context/AuthContext.jsx";

describe("MainLayout Integration Tests", () => {
  beforeEach(() => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      isLoggedIn: false,
    });
  });

  it("renders the navbar", () => {
    const { container } = render(
      <MemoryRouter>
        <MainLayout />
      </MemoryRouter>
    );

    const navbar = container.querySelector("#navbar");
    expect(navbar).toBeInTheDocument();

    // Scope queries inside #navbar so it doesn't collide with the footer logo
    expect(within(navbar).getByAltText("E3IT logo")).toBeInTheDocument();
    expect(within(navbar).getByRole("button", { name: /menu/i })).toBeInTheDocument();
  });

  it("renders the footer", () => {
    render(
      <MemoryRouter>
        <MainLayout />
      </MemoryRouter>
    );

    expect(screen.getByText(/Last Updated/i)).toBeInTheDocument();
  });
});
