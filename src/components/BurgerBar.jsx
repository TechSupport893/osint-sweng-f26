import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router";
import { Pressable } from "./Pressable.jsx";

/**
 * Menu button that opens a dropdown of links
 */
export default function BurgerBar() {
  const [open, setOpen] = useState(false);
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();


  //Log the user out and close the menu
  const handleLogout = async () => {
    await logout("User logout");
    setOpen(false);
    navigate("/login");
  };

  return (
    <div className="relative ">
      {/*Button that opens the burger bar menu */}
      <Pressable
        onClick={() => setOpen(!open)}
        aria-label="Menu"
        aria-expanded={open}
        styles="text-2xl p-2 rounded hover:bg-gray-200 cursor-pointer"
      >
        ☰
      </Pressable>

      {/*Dropdown that only renders while open is true */}
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-background-1 text-gray-900 shadow-lg rounded p-3 border border-gray-200 flex flex-col gap-2 text-left">
          {isLoggedIn ? (
            <>
              <Pressable
                onClick={() => {
                  setOpen(false);
                  navigate("/account-settings");
                }}
                styles="text-left hover:underline"
              >
                Account settings
              </Pressable>
              <Pressable
                onClick={handleLogout}
                styles="text-left hover:underline"
              >
                Logout
              </Pressable>
            </>
          ) : (
            <Pressable
              onClick={() => {
                setOpen(false);
                navigate("/login");
              }}
              styles="text-left hover:underline"
            >
              Login
            </Pressable>
          )}
        </div>
      )}
    </div>
  );
}