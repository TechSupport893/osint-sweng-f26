import { Routes, Route } from "react-router";
import MainLayout from "./layouts/MainLayout.jsx";

import MainSearch from "./pages/MainSearch.jsx";
import History from "./pages/History.jsx";
import Login from "./pages/Login.jsx";
import CreateAccount from "./pages/CreateAccount.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<MainSearch />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<CreateAccount />} />
        <Route path="/history" element={<History />} />
      </Route>
    </Routes>
  );
}
