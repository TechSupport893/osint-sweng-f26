import e3itLogo from '../assets/e3it.svg'
import BurgerBar from "./BurgerBar";

export function NavBar() {
  return (
    <div //sticky navbar with border
      id="navbar"
      className=" flex w-screen h-[max(10vh,3rem)] bg-background-1 border-background-2 border-b-[5px] justify-between items-center px-10"
    >
      <img src={e3itLogo} className="h-1/2" alt="E3IT logo" /> {/*displays e3it logo on the left (beginning) of the navbar*/}
      <div className="flex justify-end items-center gap-10">
        <a //anchor link to home page
          href="./home"
          rel="noopener noreferrer"
          className="hover:text-background-2 text-base font-bold"
        >
          Home
        </a>
        <a //anchor link to history page
          href="./history"
          rel="noopener noreferrer"
          className="hover:text-background-2 text-base font-bold"
        >
          History
        </a>
        <BurgerBar></BurgerBar> {/*displays burger bar on the right (end) of the navbar*/}
      </div>
    </div>
  );
}