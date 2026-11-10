import { Title } from "../components/Title.jsx";
import { VerifyEmailForm } from "../components/VerifyEmailForm.jsx";
import { Pressable } from "../components/Pressable.jsx";
import { useState } from "react";
import Alert from "../components/Alert.jsx";
import { useNavigate } from 'react-router'

export default function VerifyEmail() {
  const [showAlert, setShowAlert] = useState(false); //whether or not the alert will show
  const [alertType, setAlertType] = useState("error"); //the type (color) of the alert
  const [alertMessage, setAlertMessage] = useState(""); //the message that goes along with the alert
  const navigate = useNavigate();

  const host = window.location.host;
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";

  // Creates the base URL using the current host and branch.
  const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

  const handleSubmit = async (code) => {
    console.log("Submitting code:", code);

    const verificationCode = {
      verificationCode: code
    }
    try {
      const response = await fetch(
        `/sprint-3-leo/src/pages/private/verify.php`, 
        {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        body: {
          code: JSON.stringify({verificationCode}),
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setAlertType("error");
        setShowAlert(true);
        setAlertMessage("Verification Failed. Please Try again.");
        return;
      } else if (response.ok && result.success) {
        setAlertType("success");
        setShowAlert(true);
        setAlertMessage(
          "Verification successful. You will be redirected shortly.",
        );
        setTimeout(() => {
          navigate("/");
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
          <Pressable onPress={() => {}}>Resend Code</Pressable>
        </div>
        <div>
          {showAlert === true && (
            <Alert
              type={alertType}
              name={alertType !== "success" ? "Error" : "Success"}
              description={alertMessage}
            />
          )}
        </div>
      </div>
    </>
  );
}
