import { useState } from "react";
import Alert from "./Alert.jsx";
import { Pressable } from "./Pressable.jsx";

export function CreateAccountForm() {
  const [domain, setDomain] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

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
      "/sprint-3-roshan/src/pages/private/create_account.php",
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
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error(result.message);
      return false;
    }

    console.log(result.message);
    return result.success;
  }

  return (
    //form for account creation
    <div
      id="search"
      className="flex flex-col shrink-0 p-4 gap-4 border border-background-2 rounded-2xl border-2 w-100 h-150 mx-auto items-start"
    >
      <label className="text-secondary font-bold" htmlFor="first-name">
        First Name
      </label>
      <input //input field for First name
        id="first-name"
        type="text"
        placeholder="First Name"
        value={firstName}
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
        onChange={(event) => setFirstName(event.target.value)}
      />

      <label className="text-secondary font-bold" htmlFor="last-name">
        Last Name
      </label>
      <input //input field for Last name
        id="last-name"
        type="text"
        placeholder="Last Name"
        value={lastName}
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
        onChange={(event) => setLastName(event.target.value)}
      />

      <label className="text-secondary font-bold" htmlFor="email">
        Email
      </label>
      <input //input field for email
        id="email"
        type="text"
        placeholder="email@example.com"
        value={email}
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
        onChange={(event) => setEmail(event.target.value)}
      />

      <label className="text-secondary font-bold" htmlFor="password">
        Password
      </label>
      <input //input field for password
        id="password"
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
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
      <button
        type="button"
        disabled={!passwordValid}
        onClick={async () => {
          setShowAlert(false);
          try {
            const success = await createAccount();

            if (!success) {
              setShowAlert(true);
            }
          } catch (error) {
            setShowAlert(true);
          }
        }}
        className={`border rounded-2xl px-4 py-2 ${
          passwordValid
            ? "bg-[#0099cb] text-white"
            : "bg-gray-400 disabled:cursor-not-allowed"
        }`}
      >
        Create Account
      </button>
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
