import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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

  it("can reveal reset passwords independently", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      }),
    );

    render(
      <MemoryRouter
        initialEntries={[
          "/reset-password#token=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
        ]}
      >
        <ResetPassword />
      </MemoryRouter>,
    );

    const newPassword = await screen.findByTestId("password");
    const passwordConfirmation = screen.getByTestId("confirm-password");

    fireEvent.click(screen.getByRole("button", { name: "Show new password" }));

    expect(newPassword).toHaveAttribute("type", "text");
    expect(passwordConfirmation).toHaveAttribute("type", "password");

    fireEvent.click(
      screen.getByRole("button", { name: "Show password confirmation" }),
    );

    expect(passwordConfirmation).toHaveAttribute("type", "text");
    vi.unstubAllGlobals();
  });
});
