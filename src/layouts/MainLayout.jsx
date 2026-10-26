import { Outlet } from "react-router";
import { NavBar } from "../components/NavBar.jsx";
import { Footer } from "../components/Footer.jsx";
import { AuthProvider } from "../context/AuthContext.jsx";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col justify-between">
      <AuthProvider>
        <NavBar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </AuthProvider>
    </div>
  );
}
