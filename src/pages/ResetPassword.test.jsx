import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router";
import ResetPassword from "./ResetPassword";

describe("ResetPassword", () => {
  it("does not show the form without a reset token", () => {
    render(
      <MemoryRouter initialEntries={["/reset-password"]}>
        <ResetPassword />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/This reset link is invalid or expired/i),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("reset-password")).not.toBeInTheDocument();
  });

  it("validates the token and submits a new password", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter
        initialEntries={["/reset-password#token=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"]}
      >
        <ResetPassword />
      </MemoryRouter>,
    );

    await screen.findByTestId("reset-password");
    const password = "Password123!";
    await user.type(screen.getByTestId("password"), password);
    await user.type(screen.getByTestId("confirm-password"), password);
    await user.click(screen.getByRole("button", { name: "Reset Password" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      action: "validate",
      token: expect.any(String),
    });
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toMatchObject({
      action: "reset",
      password,
    });
    expect(screen.queryByTestId("reset-password")).not.toBeInTheDocument();
    expect(
      await screen.findByText("Your password has been reset. You can now sign in."),
    ).toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
