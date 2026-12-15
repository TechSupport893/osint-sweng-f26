import { useContext, createContext } from "react";

// Shared authentication context.
export const AuthContext = createContext({
  user: null,
  isLoggedIn: false,
  loading: true,
  login: () => {},
  logout: () => {},
});

// Shortcut for accessing authentication context.
export function useAuth() {
  return useContext(AuthContext);
}