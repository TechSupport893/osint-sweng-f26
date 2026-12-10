import { Title } from "../components/Title.jsx";
import { Link } from "react-router";
import { VerifyEmailForm } from "../components/VerifyEmailForm.jsx";
import { Pressable } from "../components/Pressable.jsx";
import { useState } from "react";
import Alert from "../components/Alert.jsx";
import { useNavigate } from "react-router";

export default function VerifyEmail() {
  const [showAlert, setShowAlert] = useState(false);
  const [alertType, setAlertType] = useState(null);
  const [alertMessage, setAlertMessage] = useState("");
  const [isResending, setIsResending] = useState(false);
  const navigate = useNavigate();

  const host = window.location.host;
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";

  // Creates the base URL using the current host and branch.
  const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

  const handleResend = async () => {
    setIsResending(true);
    setShowAlert(false);

    try {
      const response = await fetch(
        `${BASE_URL}/src/pages/private/resend_verification.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const result = await response.json();

      setAlertType(response.ok && result.success ? "success" : "error");
      setAlertMessage(
        result.message ||
          (result.success
            ? "Verification email sent successfully. Please check your inbox."
            : "Unable to send a verification email."),
      );
      setShowAlert(true);
    } catch (error) {
      console.error("Verification email resend error:", error);
      setAlertType("error");
      setAlertMessage("Unable to connect to the server. Please try again.");
      setShowAlert(true);
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (code) => {
    try {
      const response = await fetch(`${BASE_URL}/src/pages/private/verify.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setAlertType("error");
        setShowAlert(true);
        setAlertMessage("Verification Failed. Please Try again.");
        return;
      } else {
        setAlertType("success");
        setShowAlert(true);
        setAlertMessage(
          "Verification successful. You will be redirected shortly.",
        );
        setTimeout(() => {
          navigate("/login");
        }, 5000);
      }
    } catch (error) {
      console.error("Verification error: ", error);

      setAlertType("error");
      setShowAlert(true);
      setAlertMessage("Unable to connect to the server. Please try again.");
    }
  };

  return (
    <>
      <div className="body">
        <Title>Verify Email</Title>
        <VerifyEmailForm handleSubmit={handleSubmit} />
        <div>
          <Pressable onClick={handleResend} disabled={isResending}>
            {isResending ? "Sending..." : "Resend Code"}
          </Pressable>
        </div>
        <div className="w-100 self-center">
          {showAlert && (
            <>
              <Alert
                type={alertType}
                name={alertType !== "success" ? "Error" : "Success"}
                description={alertMessage}
              />
              <div>
                {alertType === "success" && (
                  <>
                    Click{" "}
                    <Link to="/login" className="underline text-background-2">
                      here
                    </Link>{" "}
                    for manual redirection
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
