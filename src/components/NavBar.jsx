import e3itLogo from "../assets/e3it.svg";
import BurgerBar from "./BurgerBar";
import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
export function NavBar() {
  const { isLoggedIn } = useAuth();
  return (
    <div className="fixed top-0 z-50">
      <div //sticky navbar with border
        id="navbar"
        className=" flex w-screen h-[max(10vh,3rem)] bg-background-1 border-background-2 border-b-[5px] justify-between items-center px-10 "
      >
        <img src={e3itLogo} className="h-1/2" alt="E3IT logo" />{" "}
        {/*displays e3it logo on the left (beginning) of the navbar*/}
        <div className="flex justify-end items-center gap-10">
          {isLoggedIn && (
            <>
              <NavLink //anchor link to home page
                to="/"
                className="hover:text-background-2 text-base font-bold"
              >
                Home
              </NavLink>
              <NavLink //anchor link to history page
                to="/history"
                className="hover:text-background-2 text-base font-bold"
              >
                History
              </NavLink>
            </>
          )}

          <BurgerBar />
          {/*displays burger bar on the right (end) of the navbar*/}
        </div>
      </div>
    </div>
  );
}
