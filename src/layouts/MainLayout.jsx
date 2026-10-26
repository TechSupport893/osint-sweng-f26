import { Outlet } from "react-router";
import { NavBar } from "../components/NavBar.jsx";
import { Footer } from "../components/Footer.jsx";
export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col justify-between">
        <NavBar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
    </div>
  );
}
