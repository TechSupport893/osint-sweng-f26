import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PasswordInput } from "./PasswordInput.jsx";

describe("PasswordInput", () => {
  it("reveals and hides the password", () => {
    render(
      <PasswordInput
        id="password"
        aria-label="Password"
        value="secret"
        readOnly
      />,
    );

    const input = screen.getByLabelText("Password");
    const path = document.querySelector("svg path");

    expect(input).toHaveAttribute("type", "password");
    expect(path).toHaveAttribute(
      "d",
      "M 0 2 C 4 3 4 3 8 2 C 7 3 6 4 4 4 C 2 4 1 3 0 2",
    );
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    expect(path).toHaveAttribute(
      "d",
      "M 0 7 C 1 6 2 5 4 5 S 7 6 8 7 L 5 7 S 5 6 4 6 S 3 7 3 7 z C 1 8 2 9 4 9 S 7 8 8 7 L 5 7 S 5 8 4 8 S 3 7 3 7",
    );
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
    expect(path).toHaveAttribute(
      "d",
      "M 0 2 C 4 3 4 3 8 2 C 7 3 6 4 4 4 C 2 4 1 3 0 2",
    );
  });

  it("keeps visibility state independent for each password field", () => {
    render(
      <>
        <PasswordInput
          id="old-password"
          aria-label="Old password"
          visibilityLabel="old password"
        />
        <PasswordInput
          id="new-password"
          aria-label="New password"
          visibilityLabel="new password"
        />
      </>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Show old password" }),
    );

    expect(screen.getByLabelText("Old password")).toHaveAttribute("type", "text");
    expect(screen.getByLabelText("New password")).toHaveAttribute(
      "type",
      "password",
    );
  });
});
