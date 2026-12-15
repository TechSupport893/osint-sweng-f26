import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router";
import userEvent from "@testing-library/user-event";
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

  it("requests a new verification code when resend is clicked", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ inactive: false }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: "A new verification code has been sent to your email.",
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <VerifyEmail />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Resend Code" }));

    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("/src/pages/private/resend_verification.php"),
      expect.objectContaining({ method: "POST" })
    );
    expect(
      await screen.findByText("A new verification code has been sent to your email.")
    ).toBeInTheDocument();

    vi.unstubAllGlobals();
  });

});
