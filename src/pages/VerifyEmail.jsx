import { Title } from "../components/Title.jsx";
import { VerifyEmailForm } from "../components/VerifyEmailForm.jsx";
import { Pressable } from "../components/Pressable.jsx";
import axios from "axios";
import api from "../services/api";
import { useState } from "react";
import Alert from "../components/Alert.jsx";

export default function VerifyEmail() {
  const [result, setResult] = useState(null);
  const handleSubmit = async (code) => {
    console.log("Submitting code:", code);
    try {
      const response = await api.post("/verify.php", {
        code: code,
        email: "user@example.com", // Replace with the actual email value
      });
      console.log("Verification response:", response.data);
      setResult(response.data["success"]);
    } catch (error) {
      console.error("Verification error:", error);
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
          {result === false && (
            <Alert
              type="error"
              name="Invalid Code"
              description="Verification failed, please try again."
            />
          )}
          
          {result === true && (
            <Alert
              type="success"
              name="Success"
              description="Verification successful. You will be redirected shortly."
            />
          )}
        </div>
      </div>
    </>
  );
}
