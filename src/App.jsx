import { Footer } from "./components/Footer.jsx";
import { Outlet } from "react-router";
import { AuthProvider } from "./context/AuthContext.jsx";
export default function App() {
    
  return (
    <>
    <AuthProvider>
      <Outlet />
      <Footer />
    </AuthProvider>
    </>
  );
}
