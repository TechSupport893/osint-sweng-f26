import { useState } from "react";
import { NavBar } from "./components/NavBar.jsx";
import { Footer } from "./components/Footer.jsx";
import { LoginForm } from "./components/LoginForm.jsx";
import { Title } from "./components/Title.jsx";
import heroBg from "./assets/hero.jpg";

function Login() {
  const [domain, setDomain] = useState("");
  return (
    <>
      <div className="fixed top-0 z-50">
        <NavBar />
      </div>

      <div className="body flex h-screen justify-between flex-col gap-10 pt-[max(10vh,3rem)]" /*container with title, login form and footer*/>
        <div
          id="title-container"
          className=" h-40 shrink-0 flex items-center justify-center"
          style={{
            backgroundImage: `url(${heroBg})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
          }}
        >
          <Title>Login</Title>
        </div>

        <LoginForm></LoginForm>

        <Footer></Footer>
      </div>
    </>
  );
}

export default Login;
