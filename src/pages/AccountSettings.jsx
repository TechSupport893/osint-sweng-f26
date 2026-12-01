import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Alert from "../components/Alert.jsx";
import { getAppBaseUrl } from "../utils/appBaseUrl.js";

export default function AccountSettings() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState(user?.email || "");
  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [code, setCode] = useState("");
  const [emailVerificationRequired, setEmailVerificationRequired] =
    useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [notice, setNotice] = useState(null);
  const baseUrl = getAppBaseUrl();

  async function saveAccount(event) {
    event.preventDefault();
    setNotice(null);
    setIsSaving(true);

    try {
      const response = await fetch(
        `${baseUrl}/src/pages/private/update_account.php`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, firstName, lastName }),
        },
      );
      const result = await response.json();

      if (!response.ok || !result.success) {
        if (result.user) {
          login(result.user);
        }
        if (result.emailVerificationRequired) {
          setEmailVerificationRequired(true);
        }
        setNotice({
          type: "error",
          message: result.message || "Unable to update account settings.",
        });
        return;
      }

      login(result.user);
      setEmailVerificationRequired(
        Boolean(result.emailVerificationRequired),
      );
      setNotice({ type: "success", message: result.message });
      if (!result.emailVerificationRequired) {
        setEmail(result.user.email);
      }
    } catch (error) {
      console.error("Account settings update error:", error);
      setNotice({
        type: "error",
        message: "Unable to connect to the server. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function verifyNewEmail(event) {
    event.preventDefault();
    setNotice(null);
    setIsVerifying(true);

    try {
      const response = await fetch(
        `${baseUrl}/src/pages/private/confirm_email_change.php`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        },
      );
      const result = await response.json();

      if (!response.ok || !result.success) {
        setNotice({
          type: "error",
          message: result.message || "Unable to verify the new email address.",
        });
        return;
      }

      login(result.user);
      setEmail(result.user.email);
      setFirstName(result.user.first_name);
      setLastName(result.user.last_name);
      setCode("");
      setEmailVerificationRequired(false);
      setNotice({ type: "success", message: result.message });
    } catch (error) {
      console.error("Email change verification error:", error);
      setNotice({
        type: "error",
        message: "Unable to connect to the server. Please try again.",
      });
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <div className="w-full px-6 pt-[max(10vh,3rem)] pb-10 text-left">
      <h1 className="mb-8 text-3xl font-bold">Account Settings</h1>

      <form onSubmit={saveAccount} className="flex flex-col items-start gap-5 py-8">
        <label className="flex w-full max-w-md flex-col gap-2 font-semibold">
          Email
          <input
            data-testid="account-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-lg border border-background-2 px-3 py-2 font-normal"
          />
        </label>

        <label className="flex w-full max-w-md flex-col gap-2 font-semibold">
          First Name
          <input
            data-testid="account-first-name"
            type="text"
            autoComplete="given-name"
            required
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            className="rounded-lg border border-background-2 px-3 py-2 font-normal"
          />
        </label>

        <label className="flex w-full max-w-md flex-col gap-2 font-semibold">
          Last Name
          <input
            data-testid="account-last-name"
            type="text"
            autoComplete="family-name"
            required
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            className="rounded-lg border border-background-2 px-3 py-2 font-normal"
          />
        </label>

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-[#0099cb] px-5 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {emailVerificationRequired && (
        <form
          onSubmit={verifyNewEmail}
          className="flex max-w-md flex-col items-start gap-4 py-4"
        >
          <p>
            Enter the six-digit code sent to <strong>{email}</strong> to confirm
            the new email address. Saving your settings again will resend the
            code if needed.
          </p>
          <label className="flex w-full flex-col gap-2 font-semibold">
            Email verification code
            <input
              data-testid="email-change-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) => {
                if (/^\d{0,6}$/.test(event.target.value)) {
                  setCode(event.target.value);
                }
              }}
              className="rounded-lg border border-background-2 px-3 py-2 font-normal"
            />
          </label>
          <button
            type="submit"
            disabled={code.length !== 6 || isVerifying}
            className="rounded-lg bg-[#0099cb] px-5 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {isVerifying ? "Verifying..." : "Verify New Email"}
          </button>
        </form>
      )}

      {notice && (
        <div className="max-w-md">
          <Alert
            type={notice.type}
            name={notice.type === "success" ? "Account Settings" : "Error"}
            description={notice.message}
          />
        </div>
      )}
    </div>
  );
}
