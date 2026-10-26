import { useState } from "react";
import { CreateAccountForm } from "../components/CreateAccountForm.jsx";
import { Title } from "../components/Title.jsx";
import { Pressable } from "../components/Pressable.jsx";
import { useNavigate } from "react-router";
function CreateAccount() {
  const [domain, setDomain] = useState("");
  const navigate = useNavigate();
  return (
    <>
      <div
        className="body" /*container with title, create account form and footer*/
      >
        <Title>Create Account</Title>

        <CreateAccountForm></CreateAccountForm>
        <div className="flex flex-col gap-2">
          <p>Already have an account? </p>
          <p>
            <Pressable onClick={() => navigate("/login")}>Login</Pressable>
          </p>
        </div>
      </div>
    </>
  );
}

export default CreateAccount;
