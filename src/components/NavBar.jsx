import e3itLogo from '../assets/e3it.svg'
import BurgerBar from "./BurgerBar";

export function NavBar() {
    //4 = 1rem
  return (
    <div
      id="navbar"
      className=" flex sticky top-0 z-50 w-screen h-[max(10vh,3rem)] bg-white border-cyan-500 border-b-[5px] justify-between items-center px-10"
    >
      <img src={e3itLogo} className="h-1/2" alt="E3IT logo" />
      <div className="flex justify-end items-center gap-10">
        <a
          href="."
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-cyan-500 text-base font-bold"
        >
          Home
        </a>
        <a
          href="."
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-cyan-500 text-base font-bold"
        >
          History
        </a>
        <BurgerBar></BurgerBar>
      </div>
    </div>
  );
}