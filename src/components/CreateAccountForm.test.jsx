import { render, screen, act } from "@testing-library/react";
import { CreateAccountForm } from "./CreateAccountForm";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";

// describe("CreateAccountForm Component", () => {
//   it("renders CreateAccountForm component", () => {
//     render(<CreateAccountForm />);
//     const form = screen.getByTestId("create-account-form");
//     expect(form).toBeInTheDocument();
//   });
//   it("renders input fields for first name, last name, email, and password", () => {
//     render(<CreateAccountForm />);
//     const firstNameLabel = screen.getByTestId("first-name-label");
//     const lastNameLabel = screen.getByTestId("last-name-label");
//     const emailLabel = screen.getByTestId("email-label");
//     const passwordLabel = screen.getByTestId("password-label");
//     expect(firstNameLabel).toBeInTheDocument();
//     expect(lastNameLabel).toBeInTheDocument();
//     expect(passwordLabel).toBeInTheDocument();
//     expect(emailLabel).toBeInTheDocument();
//     const firstNameInput = screen.getByTestId("first-name");
//     const lastNameInput = screen.getByTestId("last-name");
//     const emailInput = screen.getByTestId("email");
//     const passwordInput = screen.getByTestId("password");
//     expect(firstNameInput).toBeInTheDocument();
//     expect(lastNameInput).toBeInTheDocument();
//     expect(emailInput).toBeInTheDocument();
//     expect(passwordInput).toBeInTheDocument();
//   });

//   it("renders the password requirements section", () => {
//     render(<CreateAccountForm />);
//     const passwordRequirements = screen.getByText("Password Requirements:");
//     expect(passwordRequirements).toBeInTheDocument();
//   });

//   it("enables the create account button when all password requirements are met", async () => {
//     render(<CreateAccountForm />);
//     const firstNameInput = screen.getByTestId("first-name");
//     const lastNameInput = screen.getByTestId("last-name");
//     const emailInput = screen.getByTestId("email");
//     const passwordInput = screen.getByTestId("password");
//     await act(async () => {
//       await userEvent.type(firstNameInput, "John");
//       await userEvent.type(lastNameInput, "Doe");
//       await userEvent.type(emailInput, "john.doe@example.com");
//       await userEvent.type(passwordInput, "Password123!");
//     });
//     const submitButton = screen.getByText("Create Account");
//     expect(submitButton).not.toBeDisabled();
//   });
//   it("renders the create account button and it is disabled initially", () => {
//     render(<CreateAccountForm />);
//     const submitButton = screen.getByText("Create Account");
//     expect(submitButton).toBeInTheDocument();
//     expect(submitButton).toBeDisabled();
//   });
// });
