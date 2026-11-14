import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter, useNavigate } from "react-router";
import CreateAccount from "./CreateAccount";

describe("CreateAccount Integration Tests", () => {

  it("renders the title", () => {

    render(
      <MemoryRouter>
        <CreateAccount />
      </MemoryRouter>
    );

    expect(
      screen.getByText("Create Account", { selector: "#title" })
    ).toBeInTheDocument();

  });

  it("renders the Create Account form", () => {
    render(
      <MemoryRouter>
        <CreateAccount />
      </MemoryRouter>
    );

    const form = screen.getByTestId("create-account-form");

    expect(form).toBeInTheDocument();
  });

  it("renders the text and login button", () => {

    render(
      <MemoryRouter>
        <CreateAccount />
      </MemoryRouter>
    );

    expect(
      screen.getByText("Already have an account?")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Login" })
    ).toBeInTheDocument();

  });

});
