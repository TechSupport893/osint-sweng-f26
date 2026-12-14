import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import { CreateAccountForm } from "./CreateAccountForm.jsx";

const renderCreateAccountForm = () =>
  render(
    <MemoryRouter>
      <CreateAccountForm />
    </MemoryRouter>,
  );

describe("CreateAccountForm component", () => {
  it("renders the account fields and password requirements", () => {
    renderCreateAccountForm();

    expect(screen.getByTestId("create-account-form")).toBeInTheDocument();
    expect(screen.getByTestId("first-name")).toBeInTheDocument();
    expect(screen.getByTestId("last-name")).toBeInTheDocument();
    expect(screen.getByTestId("email")).toBeInTheDocument();
    expect(screen.getByTestId("password")).toBeInTheDocument();
    expect(screen.getByText("Password Requirements:")).toBeInTheDocument();
  });

  it("keeps account creation disabled until the password meets requirements", () => {
    renderCreateAccountForm();

    const createAccountButton = screen.getByRole("button", {
      name: "Create Account",
    });
    expect(createAccountButton).toBeDisabled();

    fireEvent.change(screen.getByTestId("password"), {
      target: { value: "Password123!" },
    });

    expect(createAccountButton).not.toBeDisabled();
  });
});
