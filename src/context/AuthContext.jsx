import { useState, useEffect } from "react";
import { AuthContext } from "./useAuth";

// Shared authentication context.
// export const AuthContext = createContext({
//   user: null,
//   isLoggedIn: false,
//   loading: true,
//   login: () => {},
//   logout: () => {},
// });

/**
 * Wraps the app and maintains authentication state.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Determine the current application branch.
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";

  const BASE_URL = `${window.location.origin}${branch ? "/" + branch : ""}`;

  // Restore the PHP session whenever the application loads.
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/private/check_session.php`,
          {
            method: "GET",
            credentials: "same-origin",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const result = await response.json();

        if (response.ok && result.success) {
          setUser(result.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Session restoration error:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, [BASE_URL]);

  // Call after a successful login.
  const login = (userData) => {
    setUser(userData);
  };

  // Clear the user when logging out.
  // Log out of the PHP session and clear React authentication.
  const logout = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/private/logout.php`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Accept": "application/json"
          }
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Logout failed.");
      }
    } finally {
      // Clear the React authentication state.
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Shortcut for accessing authentication context.
// export function useAuth() {
//   return useContext(AuthContext);
// }
