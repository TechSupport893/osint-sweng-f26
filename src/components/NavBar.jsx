import e3itLogo from "../assets/e3it.svg";
import BurgerBar from "./BurgerBar";
import { NavLink } from "react-router";
import { useAuth } from "../context/useAuth";
export function NavBar() {
  const { isLoggedIn } = useAuth();
  return (
    <div className="fixed top-10 md:top-0 z-50 w-full">
      <div //sticky navbar with border
        id="navbar"
        className="mx-auto shadow-lg md:shadow-none flex w-4/5 md:w-screen h-[max(10vh,3rem)] rounded-full md:rounded-none bg-background-1 border-background-2 md:border-b-[5px] justify-between items-center px-4 md:px-10"
      >
        <img src={e3itLogo} className="h-1/2" alt="E3IT logo" />{" "}
        {/*displays e3it logo on the left (beginning) of the navbar*/}
        <div className="flex justify-end items-center gap-2 md:gap-10">
          {isLoggedIn && (
            <>
              <div className="hidden md:block">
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
              </div>
            </>
          )}

          <BurgerBar />
          {/*displays burger bar on the right (end) of the navbar*/}
        </div>
      </div>
    </div>
  );
}
