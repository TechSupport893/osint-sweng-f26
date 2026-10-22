import { useState } from "react";
import Alert from "./Alert.jsx";

export function LoginForm() {
  const [credentials, setCredentials] = useState({
    email: "",
    password: ""
  });
  const [showAlert, setShowAlert] = useState(false); //whether or not the alert will show
  const [alertType, setAlertType] = useState("error"); //the type (color) of the alert
  const [alertMessage, setAlertMessage] = useState(""); //the message that goes along with the alert
  const [rememberMe, setRememberMe] = useState(false); //whether or not the remember me box is checked
  const handleSubmit = () => {
    const emailInput = document.querySelector('input[type="email"]');

    if (!emailInput.checkValidity()) {
      setAlertType("warning");
      setAlertMessage("Please enter a valid email address.");
      setShowAlert(true);
      return;
    }

    setAlertType("error");
    setAlertMessage("Username or password is incorrect. Please try again.");
    setShowAlert(true);
  }; //sets the appropriate alert type depending on if the email is formatted properly
  return(
    <div id="search" className="flex flex-col shrink-0 p-4 gap-4 border border-background-2 rounded-2xl border-2 w-100 h-100 mx-auto items-start" /*container for login form*/>
      <text className="text-secondary font-bold">Email</text>
      <input //input field for email
        type="email"
        placeholder="Enter your email"
        className="border border-background-2 rounded-lg px-2 h-[6vh] w-full"
        value={credentials.email}
        onChange={(e) => setCredentials({...credentials, email: e.target.value})}
      ></input>
      <text className="text-secondary font-bold">Password</text>
      <input //input field for password
        type="password"
        placeholder="Enter your password"
        className="border border-background-2 rounded-lg px-2 h-[6vh] w-full"
        value={credentials.password}
        onChange={(e) => setCredentials({...credentials, password: e.target.value})}
      ></input>

      <div className="flex flex-row items-center gap-4" /*a flex row containing two flex columns, one for forgot password/create account and one for submit/remember me*/>
        <div className="flex flex-col gap-4">
          <a //anchor link to forgot password page
            href="./forgot-password"
            rel="noopener noreferrer"
            className="hover:text-background-2 text-secondary"
          >
            Forgot Password?
          </a>
          <a //anchor link to create account page
            href="./create-account"
            rel="noopener noreferrer"
            className="hover:text-background-2 text-secondary"
          >
            Create Account
          </a>
          
        </div>
        <div className="flex flex-col gap-4">
          <button //button to submit login form
            disabled={credentials.email === "" || credentials.password === ""}
            onClick={handleSubmit}
            className={`ml-16 bg-background-2 rounded-lg w-30 h-10 text-background-1 text-lg font-semibold ${credentials.email === "" || credentials.password === "" ? "cursor-not-allowed" : "cursor-pointer"}`}
          >
            Enter
          </button>
          
          <div className="flex flex-row gap-4 ml-10">
            <text className="text-secondary font-bold">Remember me?</text>
            <button //button to toggle remember me option
              onClick={() => setRememberMe(!rememberMe)}
              className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                rememberMe
                  ? "bg-background-2 border-gray-700"
                  : "bg-transparent hover:bg-gray-200 border-gray-400"
              }`}
            >
            </button>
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
    </div>
  );
}
