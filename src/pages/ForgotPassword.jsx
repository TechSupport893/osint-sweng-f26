import { useState } from "react";
import { ForgotPasswordForm } from "../components/ForgotPasswordForm.jsx";
import { Title } from "../components/Title.jsx";
import { Pressable } from "../components/Pressable.jsx";
import { useNavigate } from "react-router";
function ForgotPassword() {
  const navigate = useNavigate();
  return (
    <div
            className="body" /*container with title, create account form and footer*/
          >
            <Title>Forgot Password</Title>
    
            <ForgotPasswordForm></ForgotPasswordForm>
            <div className="flex flex-col gap-2">
              <p>Already have an account? </p>
              <p>
                <Pressable onClick={() => navigate("/login")}>Login</Pressable>
              </p>
            </div>
          </div>
  );
}

export default ForgotPassword;