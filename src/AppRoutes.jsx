import { Routes, Route } from "react-router";
import { useAuth } from "./context/AuthContext.jsx";
import { ProtectedRoute } from "./pages/ProtectedRoute.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import AccountSettings from "./pages/AccountSettings.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import MainSearch from "./pages/MainSearch.jsx";
import History from "./pages/History.jsx";
import Login from "./pages/Login.jsx";
import CreateAccount from "./pages/CreateAccount.jsx";
import Results from "./pages/Results.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";

export default function AppRoutes() {
  const { isLoggedIn, logout } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/account-settings" element={<AccountSettings />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<CreateAccount />} />
        <Route element={<ProtectedRoute />}>
          <Route index element={<MainSearch />} />
          <Route path="/results" element={<Results />} />
          <Route path="/history" element={<History />} />
        </Route>
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>
    </Routes>
  );
}
