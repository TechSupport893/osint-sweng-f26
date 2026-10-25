import { createRoot } from 'react-dom/client'
import { AuthProvider } from './context/AuthContext.jsx'
import './index.css'
import App from './App.jsx'
import CreateAccount from './CreateAccount.jsx'
import { StrictMode } from "react";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <CreateAccount />
    </AuthProvider>
  </StrictMode>,
)