import { useState } from "react";
import { LoginForm } from "../components/LoginForm.jsx";
import { Title } from "../components/Title.jsx";

function Login() {
  const [domain, setDomain] = useState("");
  return (
    <>
      <div className="body" /*container with title, login form and footer*/>
        <Title>Login</Title>
        <LoginForm></LoginForm>
      </div>
    </>
  );
}

export default Login;
