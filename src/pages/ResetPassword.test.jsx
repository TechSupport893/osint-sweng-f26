import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter, useNavigate } from "react-router";
import ResetPassword from "./ResetPassword";

describe("ResetPassword Integration Tests", () => {

  it("renders the title", () => {

    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    expect(
      screen.getByText("Reset Password", { selector: "#title" })
    ).toBeInTheDocument();

  });

  it("renders the Reset Password form", () => {
    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    const form = screen.getByTestId("reset-password");

    expect(form).toBeInTheDocument();
  });

});
