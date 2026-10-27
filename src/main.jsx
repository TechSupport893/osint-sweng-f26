import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router";
import { AuthProvider } from "./context/AuthContext.jsx";
import './index.css'
import AppRoutes from './AppRoutes.jsx'
const root = document.getElementById('root')

createRoot(root).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  </BrowserRouter>,
);