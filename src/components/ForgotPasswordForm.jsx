import { useState } from "react";
import Alert from "./Alert.jsx";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  // Check whether email is in an appropriate format.
  const emailValid = email.includes("@") && email.includes(".");

  return (
    // Form for requesting a password reset
    <div
      data-testid="forgot-password-form"
      id="search"
      className="flex flex-col shrink-0 p-4 gap-4 border border-background-2 rounded-2xl border-2 w-100 h-100 mx-auto items-start"
    >
      <label
        data-testid="email-label"
        className="text-secondary font-bold"
        htmlFor="email"
      >
        Email
      </label>

      <input
        data-testid="email"
        id="email"
        type="text"
        placeholder="email@example.com"
        value={email}
        className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
        onChange={(event) => {
          setEmail(event.target.value);
          setShowAlert(false);
        }}
      />

      {/* Disable button until email format is valid */}
      <button
        type="button"
        disabled={!emailValid}
        onClick={() => {
          setShowAlert(true);
        }}
        className={`border rounded-2xl px-4 py-2 ${
          emailValid
            ? "bg-[#0099cb] text-white cursor-pointer"
            : "bg-gray-400 disabled:cursor-not-allowed"
        }`}
      >
        Submit
      </button>

      {/* Alert after password reset request */}
      {showAlert && (
        <Alert
          type="success"
          name="Forgot Password"
          description="Check your email for further instructions!"
        />
      )}
    </div>
  );
}
