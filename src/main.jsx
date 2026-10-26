import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from "react-router";
import './index.css'
import AppRoutes from './AppRoutes.jsx'
const root = document.getElementById('root')

createRoot(root).render(
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>,
);