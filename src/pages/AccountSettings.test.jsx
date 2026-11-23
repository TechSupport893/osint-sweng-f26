import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import AccountSettings from "./AccountSettings";

const authMocks = vi.hoisted(() => ({
  login: vi.fn(),
  user: {
    user_id: 7,
    first_name: "Taylor",
    last_name: "User",
    email: "old@example.com",
    is_verified: 1,
  },
}));

vi.mock("../context/AuthContext.jsx", () => ({
  useAuth: () => authMocks,
}));

describe("AccountSettings", () => {
  beforeEach(() => {
    authMocks.login.mockClear();
    vi.unstubAllGlobals();
  });

  it("saves profile details and verifies a changed email", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          emailVerificationRequired: true,
          message: "A verification code has been sent to the new email address.",
          user: {
            ...authMocks.user,
            first_name: "Taylor",
            last_name: "User",
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: "Your new email address has been verified.",
          user: {
            ...authMocks.user,
            email: "new@example.com",
          },
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <AccountSettings />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Account Settings" }),
    ).toBeInTheDocument();

    await user.clear(screen.getByTestId("account-email"));
    await user.type(screen.getByTestId("account-email"), "new@example.com");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByTestId("email-change-code")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("/src/pages/private/update_account.php"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          email: "new@example.com",
          firstName: "Taylor",
          lastName: "User",
        }),
      }),
    );

    await user.type(screen.getByTestId("email-change-code"), "123456");
    await user.click(
      screen.getByRole("button", { name: "Verify New Email" }),
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(authMocks.login).toHaveBeenLastCalledWith(
        expect.objectContaining({ email: "new@example.com" }),
      );
    });
    expect(
      await screen.findByText("Your new email address has been verified."),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("email-change-code")).not.toBeInTheDocument();
  });
});
