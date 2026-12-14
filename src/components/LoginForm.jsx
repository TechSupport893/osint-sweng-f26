import { useState } from "react";
import Alert from "./Alert.jsx";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { Link } from "react-router";
import { PasswordInput } from "./PasswordInput.jsx";

export function LoginForm() {
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });
  const [showAlert, setShowAlert] = useState(false); //whether or not the alert will show
  const [alertType, setAlertType] = useState("error"); //the type (color) of the alert
  const [alertMessage, setAlertMessage] = useState(""); //the message that goes along with the alert
  const [rememberMe, setRememberMe] = useState(false); //whether or not the remember me box is checked
  const navigate = useNavigate();
  const { login } = useAuth();

  const host = window.location.host;
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";

  // Creates the base URL using the current host and branch.
  const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

  const handleSubmit = async () => {
    const emailInput = document.querySelector("#email");

    if (!emailInput.checkValidity()) {
      setAlertType("warning");
      setAlertMessage("Please enter a valid email address.");
      setShowAlert(true);
      return;
    }

    try {
      const response = await fetch(
        `${BASE_URL}/src/pages/private/login.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify({
            ...credentials,
            rememberMe: rememberMe,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setAlertType("error");
        setAlertMessage(result.message || "Login failed.");
        setShowAlert(true);
        return;
      }

      if (result.user.is_verified === 0) {
        console.log(
          "User is not verified. Redirecting to Email Verification. ",
        );
        navigate("/verify-email");
      } else {
        // Update authentication context.
        login(result.user);

        // Navigate to the home page.
        navigate("/");
      }

      
    } catch (error) {
      console.error("Login error:", error);

      setAlertType("error");
      setAlertMessage("Unable to connect to the server. Please try again.");
      setShowAlert(true);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
      className="flex flex-col p-4 gap-4 border border-background-2 rounded-2xl border-2 w-100 h-auto mx-auto items-start" /*container for login form*/
    >
      <label htmlFor="email" className="text-secondary font-bold">
        Email
      </label>
      <input //input field for email
        id="email"
        type="email"
        placeholder="Enter your email"
        className="border border-background-2 rounded-lg px-2 h-[6vh] w-full"
        value={credentials.email}
        onChange={(e) =>
          setCredentials({ ...credentials, email: e.target.value })
        }
      ></input>
      <label htmlFor="password" className="text-secondary font-bold">
        Password
      </label>
      <PasswordInput
        id="password"
        placeholder="Enter your password"
        className="border border-background-2 rounded-lg px-2 h-[6vh] w-full"
        value={credentials.password}
        onChange={(e) =>
          setCredentials({ ...credentials, password: e.target.value })
        }
        visibilityLabel="password"
      />

      <div
        className="flex flex-row items-center gap-4 " /*a flex row containing two flex columns, one for forgot password/create account and one for submit/remember me*/
      >
        <div className="flex flex-col gap-4 items-start">
          <Link //anchor link to forgot password page
            to="/forgot-password"
            className="hover:text-background-2 text-secondary"
          >
            Forgot Password?
          </Link>
          <Link //anchor link to create account page
            to="/register"
            className="hover:text-background-2 text-secondary"
          >
            Create Account
          </Link>
        </div>
        <div className="flex flex-col gap-4">
          <button //button to submit login form
            type="submit"
            disabled={credentials.email === "" || credentials.password === ""}
            className={`ml-16 bg-background-2 rounded-lg w-30 h-10 text-background-1 text-lg font-semibold ${credentials.email === "" || credentials.password === "" ? "cursor-not-allowed" : "cursor-pointer"}`}
          >
            Enter
          </button>

          <div className="flex flex-row gap-4 ml-10">
            <label htmlFor="remember-me" className="text-secondary font-bold">
              Remember me?
            </label>
            <button //button to toggle remember me option
              type="button"
              id="remember-me"
              onClick={() => setRememberMe(!rememberMe)}
              className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                rememberMe
                  ? "bg-background-2 border-gray-700"
                  : "bg-transparent hover:bg-gray-200 border-gray-400"
              }`}
            ></button>
          </div>
        </div>
      </div>
      {showAlert && (
        <Alert //this displays the alert on the screen, if there should be one
          type={alertType}
          name={alertType === "warning" ? "Invalid Email" : "Login Failed"}
          description={alertMessage}
        />
      )}
    </form>
  );
}
