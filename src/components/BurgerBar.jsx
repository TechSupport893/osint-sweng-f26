import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { useNavigate } from "react-router";
import { Pressable } from "./Pressable.jsx";
import { NavLink } from "react-router";

/**
 * Menu button that opens a dropdown of links
 */
export default function BurgerBar() {
  const [open, setOpen] = useState(false);
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  //Log the user out and close the menu
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setOpen(false);
      navigate("/login");
    }
  };

  return (
    <div className="relative ">
      {/*Button that opens the burger bar menu */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Menu"
        aria-expanded={open}
        className="text-2xl p-2 rounded hover:bg-gray-200 cursor-pointer"
      >
        {open ? 'X' : '☰'}
      </button>

      {/*Dropdown that only renders while open is true */}
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-background-1 text-gray-900 shadow-lg rounded p-3 border border-gray-200 flex flex-col gap-2 text-left">
          {isLoggedIn ? (
            <>
              <Pressable
                onClick={() => {
                  setOpen(false);
                  navigate("/");
                }}
                styles="text-left hover:underline md:hidden"
              >
                Home
              </Pressable>
              <Pressable
                onClick={() => {
                  setOpen(false);
                  navigate("/history");
                }}
                styles="text-left hover:underline md:hidden"
              >
                History
              </Pressable>
              <Pressable
                onClick={() => {
                  setOpen(false);
                  navigate("/account-settings");
                }}
                styles="text-left hover:underline"
              >
                Account settings
              </Pressable>
              <button
                onClick={handleLogout}
                className="text-left hover:underline"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setOpen(false);
                navigate("/login");
              }}
              className="text-left hover:underline"
            >
              Login
            </button>
          )}
        </div>
      )}
    </div>
  );
}
