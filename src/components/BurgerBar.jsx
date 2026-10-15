import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function BurgerBar() {
  const [open, setOpen] = useState(false);
  const { isLoggedIn, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setOpen(false);
  };

  return (
    <div className="relative ">
      <button
        onClick={() => setOpen(!open)}
        aria-label="Menu"
        aria-expanded={open}
        className="text-2xl p-2 rounded hover:bg-gray-200 cursor-pointer"
      >
        ☰
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-background-1 text-gray-900 shadow-lg rounded p-3 border border-gray-200 flex flex-col gap-2 text-left">
          {isLoggedIn ? (
            <>
              <a href="./settings" className="hover:underline">
                Account settings
              </a>
              <button
                onClick={handleLogout}
                className="text-left hover:underline"
              >
                Logout
              </button>
            </>
          ) : (
            <a href="./login" className="hover:underline">
              Login
            </a>
          )}
        </div>
      )}
    </div>
  );
}