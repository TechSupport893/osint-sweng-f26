import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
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

  it("requests a reset link and keeps the response generic", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        message:
          "If an account exists with this email address, further instructions have been sent.",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>,
    );

    await user.type(screen.getByTestId("email"), "person@example.com");
    await user.click(screen.getByRole("button", { name: "Enter" }));

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/src/pages/private/forgot_password.php"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "person@example.com" }),
      }),
    );
    expect(
      await screen.findByText(
        "If an account exists with this email address, further instructions have been sent.",
      ),
    ).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
