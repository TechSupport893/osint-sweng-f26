import e3itLogo from '../assets/e3it.svg'
import BurgerBar from "./BurgerBar";

export function NavBar() {
  return(
    <div className="sticky top-0 z-50 w-screen h-32 bg-white border-cyan-500 border-b-[5px]">
        <img src={e3itLogo} className="base h-20 mt-6 mx-6" alt="E3IT logo" />
        <div className="flex justify-end">
            <a href="." target="_blank" rel="noopener noreferrer" className="hover:text-cyan-500 text-3xl align-right -translate-y-15 [@media(max-width:768px)]:-translate-y-25 -translate-x-60 [@media(max-width:768px)]:-translate-x-0 text-right">
                Home
            </a>
            <a href="." target="_blank" rel="noopener noreferrer" className="hover:text-cyan-500 text-3xl align-right -translate-y-15 [@media(max-width:768px)]:-translate-y-8 -translate-x-40 [@media(max-width:768px)]:-translate-x-20 text-right">
                History
            </a>
            <div className="flex items-center">
                <BurgerBar></BurgerBar>
            </div>
        </div>
    </div>
  )
}