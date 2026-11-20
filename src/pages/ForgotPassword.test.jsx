import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router";
import ForgotPassword from "./ForgotPassword";

describe("ForgotPassword Integration Tests", () => {
  it("renders the title", () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("Forgot Password", { selector: "#title" }),
    ).toBeInTheDocument();
  });

  it("renders the password reset form", () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("forgot-password-form")).toBeInTheDocument();
  });

  it("renders the login prompt and button", () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>,
    );

    expect(screen.getByText("Already have an account?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  });
});
