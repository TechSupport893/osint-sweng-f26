import { useState } from "react";
import Alert from "./Alert.jsx";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  // Check whether email is in an appropriate format.
  const emailValid = email.includes("@") && email.includes(".");

  return (
    <div
      data-testid="forgot-password-form"
      className="flex flex-col items-center w-full pt-16"
    >
      {/* Forgot Password title */}
      <h1 className="text-2xl font-semibold text-gray-500 mb-2">
        Reset Password
      </h1>

      {/* Form container */}
      <div
        id="search"
        className="flex flex-col gap-3 border-2 border-[#55c5dd] rounded-lg w-full max-w-[334px] min-h-[179px] p-8"
      >
        {/* Email label */}
        <label
          data-testid="email-label"
          className="text-gray-500 font-semibold"
          htmlFor="email"
        >
          Enter Email
        </label>

        {/* Email input */}
        <input
          data-testid="email"
          id="email"
          type="text"
          placeholder="Enter your email"
          value={email}
          className="border border-[#55c5dd] rounded-md px-2 h-[42px] w-full text-center text-gray-500 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-[#0099cb]"
          onChange={(event) => {
            setEmail(event.target.value);
            setShowAlert(false);
          }}
        />

        {/* Submit button */}
        <button
          type="button"
          disabled={!emailValid}
          onClick={() => {
            setShowAlert(true);
          }}
          className={`border rounded-lg px-8 py-2 mx-auto font-semibold text-white ${
            emailValid
              ? "bg-[#0099cb] hover:bg-[#0085b3] cursor-pointer"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Enter
        </button>

        {/* Success alert */}
        {showAlert && (
          <Alert
            type="success"
            name="Forgot Password"
            description="If an account exists with this email address, further instructions have been sent."
          />
        )}
      </div>
    </div>
  );
}
