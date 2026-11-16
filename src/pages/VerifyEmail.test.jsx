import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter, useNavigate } from "react-router";
import VerifyEmail from "./VerifyEmail";

describe("VerifyEmail Integration Tests", () => {

  it("renders the title", () => {

    render(
      <MemoryRouter>
        <VerifyEmail />
      </MemoryRouter>
    );

    expect(
      screen.getByText("Verify Email", { selector: "#title" })
    ).toBeInTheDocument();

  });

  it("renders the verify email form", () => {
    render(
      <MemoryRouter>
        <VerifyEmail />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Please enter/i)
    ).toBeInTheDocument();
  });

  it("renders the resend code button", () => {

    render(
      <MemoryRouter>
        <VerifyEmail />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("button", { name: "Resend Code" })
    ).toBeInTheDocument();

  });

});
