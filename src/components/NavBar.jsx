import e3itLogo from '../assets/e3it.svg'
import BurgerBar from "./BurgerBar";

export function NavBar() {
  return(
    <div className="sticky top-0 z-50 w-screen h-32 bg-white border-cyan-500 border-b-[5px]">
        <img src={e3itLogo} className="base h-20 mt-6 mx-6" alt="E3IT logo" />
        <div className="flex justify-end items-center h-32">
            <div className="flex justify-end ">
    <a
        href="."
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-cyan-500 text-3xl -translate-x-40 text-right"
    >
        History
    </a>
</div>
            <a href="." target="_blank" rel="noopener noreferrer" className="hover:text-cyan-500 text-3xl -translate-x-60 text-right">
                Home
            </a>
            <a href="." target="_blank" rel="noopener noreferrer" className="hover:text-cyan-500 text-3xl -translate-x-40 text-right">
                History
            </a>
            <BurgerBar></BurgerBar>
        </div>
    </div>
  )
}