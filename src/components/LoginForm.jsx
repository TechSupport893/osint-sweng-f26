import { useState } from "react";

export function LoginForm() {
  const [domain, setDomain] = useState("");
  return(
    <div id="search" className="flex flex-col shrink-0 p-4 gap-4 border border-background-2 rounded-2xl border-2 w-100 h-100 mx-auto items-start" /*container for login form*/>
      <text className="text-secondary font-bold">Email</text>
      <input //input field for email
        type="text"
        placeholder="email@example.com"
        className="border rounded-2xl px-2 h-[4vh] w-full"
      ></input>
      <text className="text-secondary font-bold">Password</text>
      <input //input field for password
        type="password"
        placeholder="Enter your password"
        className="border rounded-2xl px-2 h-[4vh] w-full"
      ></input>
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
  );
}
