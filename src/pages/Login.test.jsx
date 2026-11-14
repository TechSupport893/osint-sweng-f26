import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter, useNavigate } from "react-router";
import { AuthProvider } from "../context/AuthContext.jsx";
import Login from "./Login";

describe("Login Integration Tests", () => {

  it("renders the title", () => {

    render(
      <MemoryRouter>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByText("Login", { selector: "#title" })
    ).toBeInTheDocument();

  });

  it("renders the Login form", () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

});
