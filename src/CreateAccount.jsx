import { useState } from "react";
//import { useNavigate, Link } from "react-router-dom";
import { NavBar } from "./components/NavBar.jsx";
import { Footer } from "./components/Footer.jsx";
import { CreateAccountForm } from "./components/CreateAccountForm.jsx";
import { Title } from "./components/Title.jsx";
import heroBg from "./assets/hero.jpg";

function CreateAccount() {
  const [domain, setDomain] = useState("");
  //const navigate = useNavigate();
  return (
    <>
      <div className="fixed top-0 z-50">
        <NavBar />
      </div>

      <div className="body flex h-screen justify-between flex-col gap-10 pt-[max(10vh,3rem)]" /*container with title, create account form and footer*/>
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
          <Title>Create Account</Title>
        </div>

        <CreateAccountForm></CreateAccountForm>

        <p className="text-center">
            Already have an account?{" "}
            
            {/* <Link to="/login" className="text-blue-600 underline"> // link to login page
                login
            </Link> */}
        </p>

        <p className="text-center">
            Login{" "}
            
            {/* <Link to="/login" className="text-blue-600 underline"> // link to login page
                login
            </Link> */}
        </p>

        <Footer></Footer>
      </div>
    </>
  );
}

export default CreateAccount;