import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import { CreateAccountForm } from "./CreateAccountForm.jsx";
import { LoginForm } from "./LoginForm.jsx";
import ResetPassword from "../pages/ResetPassword.jsx";

describe("password visibility in forms", () => {
  it("can reveal the create-account password", () => {
    render(
      <MemoryRouter>
        <CreateAccountForm />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByTestId("password")).toHaveAttribute("type", "text");
  });

  it("can reveal the login password", () => {
    render(
      <MemoryRouter>
        <LoginForm />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
  });

  it("can reveal reset passwords independently", () => {
    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Show old password" }),
    );

    expect(screen.getByTestId("oldPassword")).toHaveAttribute("type", "text");
    expect(screen.getByTestId("password")).toHaveAttribute(
      "type",
      "password",
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Show new password" }),
    );

    expect(screen.getByTestId("password")).toHaveAttribute("type", "text");
  });
});
