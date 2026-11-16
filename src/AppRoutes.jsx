import { Routes, Route } from "react-router";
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
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<MainSearch />} />
        <Route path="/results" element={<Results />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<CreateAccount />} />
        <Route path="/history" element={<History />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/account-settings" element={<AccountSettings />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>
    </Routes>
  );
}
