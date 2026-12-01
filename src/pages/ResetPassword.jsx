import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import Alert from "../components/Alert.jsx";
import { PasswordInput } from "../components/PasswordInput.jsx";
import { Title } from "../components/Title.jsx";
import { getAppBaseUrl } from "../utils/appBaseUrl.js";

export function ResetPassword() {
  const location = useLocation();
  const token = new URLSearchParams(location.hash.slice(1)).get("token") || "";
  const apiUrl = `${getAppBaseUrl()}/src/pages/private/reset_password.php`;
  const [status, setStatus] = useState(token ? "checking" : "invalid");
  const [validatedToken, setValidatedToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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
  const pageStatus =
    !token ? "invalid" : validatedToken === token ? status : "checking";

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    async function validateToken() {
      try {
        const response = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "validate", token }),
        });
        const result = await response.json();

        if (active) {
          if (response.ok && result.success) {
            setValidatedToken(token);
            setStatus("valid");
          } else {
            setValidatedToken("");
            setStatus("invalid");
          }
        }
      } catch (error) {
        console.error("Password reset link validation error:", error);
        if (active) {
          setValidatedToken("");
          setStatus("error");
        }
      }
    }

    validateToken();
    return () => {
      active = false;
    };
  }, [apiUrl, token]);

  async function submitPassword(event) {
    event.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset", token, password }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 400) {
          setValidatedToken("");
          setStatus("invalid");
        } else {
          setErrorMessage(
            result.message || "Unable to reset your password right now.",
          );
        }
        return;
      }

      setStatus("complete");
    } catch (error) {
      console.error("Password reset error:", error);
      setErrorMessage("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="pt-[max(10vh,3rem)]">
      <Title>Reset Password</Title>

      {pageStatus === "checking" && (
        <p role="status" className="text-center">
          Checking reset link...
        </p>
      )}

      {(pageStatus === "invalid" || pageStatus === "error") && (
        <div className="mx-auto flex max-w-[420px] flex-col gap-4">
          <Alert
            type="error"
            name="Reset Password"
            description={
              pageStatus === "invalid"
                ? "This reset link is invalid or expired. Request a new one."
                : "Unable to verify this reset link. Please try again later."
            }
          />
          <Link to="/forgot-password" className="text-center underline">
            Request a new reset link
          </Link>
        </div>
      )}

      {pageStatus === "valid" && (
        <form
          data-testid="reset-password"
          onSubmit={submitPassword}
          className="flex flex-col shrink-0 p-4 gap-4 border border-background-2 rounded-2xl border-2 w-100 mx-auto items-start"
        >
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
            autoComplete="new-password"
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
            visibilityLabel="new password"
          />

          <label
            className="text-secondary font-bold"
            htmlFor="confirm-password"
          >
            Confirm New Password
          </label>
          <PasswordInput
            data-testid="confirm-password"
            id="confirm-password"
            placeholder="Confirm your new password"
            autoComplete="new-password"
            maxLength={128}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="border border-background-2 rounded-lg px-2 h-[4vh] w-full"
            visibilityLabel="password confirmation"
          />

          <div>
            <p className="text-left font-bold">Password Requirements:</p>
            <ul className="flex flex-col justify-center">
              {passwordCriteria.map((criterion) => (
                <li
                  key={criterion.label}
                  className={`text-left ${criterion.valid ? "text-green-600" : ""}`}
                >
                  {criterion.valid ? "✓" : "○"} {criterion.label}
                </li>
              ))}
            </ul>
          </div>

          {errorMessage && (
            <Alert
              type="error"
              name="Reset Password"
              description={errorMessage}
            />
          )}

          <button
            type="submit"
            disabled={
              !passwordValid ||
              !confirmPassword ||
              isSubmitting
            }
            className={`border rounded-2xl px-4 py-2 ${
              passwordValid && confirmPassword && !isSubmitting
                ? "bg-[#0099cb] text-white cursor-pointer"
                : "bg-gray-400 disabled:cursor-not-allowed"
            }`}
          >
            {isSubmitting ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      )}

      {pageStatus === "complete" && (
        <div className="mx-auto flex max-w-[420px] flex-col gap-4">
          <Alert
            type="success"
            name="Password Reset"
            description="Your password has been reset. You can now sign in."
          />
          <Link to="/login" className="text-center underline">
            Go to login
          </Link>
        </div>
      )}
    </div>
  );
}

export default ResetPassword;
