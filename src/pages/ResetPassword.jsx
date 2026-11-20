import { useState } from "react";
import Alert from "../components/Alert.jsx";
import { Title } from "../components/Title.jsx";
import { PasswordInput } from "../components/PasswordInput.jsx";
import { useNavigate } from "react-router";

export function ResetPassword() {
  const [showAlert, setShowAlert] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [password, setPassword] = useState("");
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

  async function resetPassword() {

    const response = await fetch(
      `/sprint-3-leo/src/pages/private/reset_password.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          oldPassword,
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
    <div className="pt-16">
      <Title>Reset Password</Title>
      
      <div
        data-testid="reset-password"
        id="search"
        className="flex flex-col shrink-0 p-4 gap-4 border border-background-2 rounded-2xl border-2 w-100 h-100 mx-auto items-start"
      >

        <label
          data-testid="oldPassword-label"
          className="text-secondary font-bold"
          htmlFor="oldPassword"
        >
          Old Password
        </label>
        <PasswordInput
          data-testid="oldPassword"
          id="oldPassword"
          placeholder="Enter your old password"
          value={oldPassword}
          onChange={(event) => setOldPassword(event.target.value)}
          className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
          visibilityLabel="old password"
        />

        <label
          data-testid="password-label"
          className="text-secondary font-bold"
          htmlFor="password"
        >
          New Password
        </label>
        <PasswordInput
          data-testid="password"
          id="password"
          placeholder="Enter your new password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
          visibilityLabel="new password"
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
            console.log("Account creation initiated.")
            try {
              const success = await resetPassword();
              if (success) {
                navigate("/verify-email");
              }

              if (!success) {
                setShowAlert(true);
              }
            } catch (error) {
              setShowAlert(true);
            } finally {
            }
          }}
          className={`border rounded-2xl px-4 py-2 ${
            passwordValid
              ? "bg-[#0099cb] text-white cursor-pointer"
              : "bg-gray-400 disabled:cursor-not-allowed"
          }`}
        >
          Reset Password
        </button>
        {/* Alert if account creation fails */}
        {showAlert && (
          <Alert
            type="error"
            name="Reset Password"
            description="Account creation failed. Please try again."
          />
        )}
      </div>
    </div>
  );
}

export default ResetPassword;
