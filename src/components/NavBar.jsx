import e3itLogo from '../assets/e3it.svg'
import BurgerBar from "./BurgerBar";

export function NavBar() {
    //4 = 1rem
  return (
    <div
      id="navbar"
      className=" flex w-screen h-[max(10vh,3rem)] bg-background-1 border-background-2 border-b-[5px] justify-between items-center px-10"
    >
      <img src={e3itLogo} className="h-1/2" alt="E3IT logo" />
      <div className="flex justify-end items-center gap-10">
        <a
          href="./home"
          rel="noopener noreferrer"
          className="hover:text-background-2 text-base font-bold"
        >
          Home
        </a>
        <a
          href="./history"
          rel="noopener noreferrer"
          className="hover:text-background-2 text-base font-bold"
        >
          History
        </a>
        <BurgerBar></BurgerBar>
      </div>
    </div>
  );
}