import { useState } from "react";
import Alert from "./Alert.jsx";
import { PasswordInput } from "./PasswordInput.jsx";
import { useNavigate } from "react-router";
import { Pressable } from "./Pressable.jsx";

export function CreateAccountForm() {
  const [showAlert, setShowAlert] = useState(false);
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const host = window.location.host;
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";

  // Creates the base URL using the current host and branch.
  const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

  //Check password requirements
  const passwordCriteria = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "At least one uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "At least one lowercase letter", valid: /[a-z]/.test(password) },
    { label: "At least one number", valid: /[0-9]/.test(password) },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const passwordValid = passwordCriteria.every((criterion) => criterion.valid);

  async function createAccount() {
    const response = await fetch(
      `${BASE_URL}/src/pages/private/create_account.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
        }),
      },
    );

    const result = await response.json();

    if (!response.ok && !result.accountCreated) {
      console.error(result.message);
      return null;
    }

    console.log(result.message);
    return result;
  }

  return (
    //form for account creation
    <div
      data-testid="create-account-form"
      id="search"
      className="flex flex-col shrink-0 p-4 gap-4 border border-background-2 rounded-2xl border-2 w-100 h-150 mx-auto items-start"
    >
      <label
        data-testid="first-name-label"
        className="text-secondary font-bold"
        htmlFor="first-name"
      >
        First Name
      </label>
      <input //input field for First name
        data-testid="first-name"
        id="first-name"
        type="text"
        placeholder="First Name"
        value={firstName}
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
        onChange={(event) => setFirstName(event.target.value)}
      />

      <label
        data-testid="last-name-label"
        className="text-secondary font-bold"
        htmlFor="last-name"
      >
        Last Name
      </label>
      <input //input field for Last name
        data-testid="last-name"
        id="last-name"
        type="text"
        placeholder="Last Name"
        value={lastName}
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
        onChange={(event) => setLastName(event.target.value)}
      />

      <label
        data-testid="email-label"
        className="text-secondary font-bold"
        htmlFor="email"
      >
        Email
      </label>
      <input //input field for email
        data-testid="email"
        id="email"
        type="text"
        placeholder="email@example.com"
        value={email}
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
        onChange={(event) => setEmail(event.target.value)}
      />

      <label
        data-testid="password-label"
        className="text-secondary font-bold"
        htmlFor="password"
      >
        Password
      </label>
      <PasswordInput
        data-testid="password"
        id="password"
        placeholder="Enter your password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        visibilityLabel="password"
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
      />

      {/* Password requirements */}
      <div>
        <p className="text-left font-bold">Password Requirements:</p>
        <ul className=" flex flex-col justify-center">
          {passwordCriteria.map((criterion) => (
            <li
              key={criterion.label}
              className={` text-left ${criterion.valid ? "text-green-600" : ""}`}
            >
              {criterion.valid ? "✓" : "○"} {criterion.label}
            </li>
          ))}
        </ul>
      </div>

      {/*Disable button until all password requirements are met*/}
      <Pressable
        disabled={!passwordValid}
        onClick={async () => {
          setShowAlert(false);
          console.log("Account creation initiated.");
          try {
            const result = await createAccount();
            if (result?.success || result?.accountCreated) {
              navigate("/verify-email", {
                state: {
                  message: result.message,
                  alertType: result.success ? "success" : "error",
                },
              });
            }

            if (!result?.success && !result?.accountCreated) {
              setShowAlert(true);
            }
          } catch {
            setShowAlert(true);
          }
        }}
        styles={`border rounded-2xl px-4 py-2 ${
          passwordValid
            ? "bg-[#0099cb] text-white cursor-pointer"
            : "bg-gray-400 disabled:cursor-not-allowed"
        }`}
      >
        Create Account
      </Pressable>
      {/* Alert if account creation fails */}
      {showAlert && (
        <Alert
          type="error"
          name="Create Account"
          description="Account creation failed. Please try again."
        />
      )}
    </div>
  );
}
