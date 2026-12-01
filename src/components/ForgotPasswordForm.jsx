import { useState } from "react";
import Alert from "./Alert.jsx";
import { getAppBaseUrl } from "../utils/appBaseUrl.js";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [requestState, setRequestState] = useState("idle");
  const [requestMessage, setRequestMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  async function requestPasswordReset(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setRequestState("idle");

    try {
      const response = await fetch(
        `${getAppBaseUrl()}/src/pages/private/forgot_password.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        },
      );
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Password reset request failed.");
      }

      setRequestMessage(
        "If an account exists with this email address, further instructions have been sent.",
      );
      setRequestState("success");
    } catch (error) {
      console.error("Password reset request error:", error);
      setRequestMessage(
        "Unable to process the request right now. Please try again later.",
      );
      setRequestState("error");
    } finally {
      setIsSubmitting(false);
    }
  }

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
      <form
        id="search"
        className="flex flex-col gap-3 border-2 border-[#55c5dd] rounded-lg w-full max-w-[334px] min-h-[179px] p-8"
        onSubmit={requestPasswordReset}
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
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          required
          value={email}
          className="border border-[#55c5dd] rounded-md px-2 h-[42px] w-full text-center text-gray-500 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-[#0099cb]"
          onChange={(event) => {
            setEmail(event.target.value);
            setRequestState("idle");
          }}
        />

        {/* Submit button */}
        <button
          type="submit"
          disabled={!emailValid || isSubmitting}
          className={`border rounded-lg px-8 py-2 mx-auto font-semibold text-white ${
            emailValid && !isSubmitting
              ? "bg-[#0099cb] hover:bg-[#0085b3] cursor-pointer"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          {isSubmitting ? "Sending..." : "Enter"}
        </button>

        {/* Success alert */}
        {requestState !== "idle" && (
          <Alert
            type={requestState === "success" ? "success" : "error"}
            name="Forgot Password"
            description={requestMessage}
          />
        )}
      </form>
    </div>
  );
}
