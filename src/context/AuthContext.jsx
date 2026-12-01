import { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "react-router";

// Creates the base URL using the current host and branch.
const host = window.location.host;
const pathParts = window.location.pathname.split("/").filter(Boolean);
const branch = pathParts[0] ?? "";
const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

//Shared login state for use of the whole program. Any component
// inside <AuthProvider> can read it by calling useAuth()
const AuthContext = createContext({
  user: null,
  isLoggedIn: false,
  login: () => {},
  logout: () => {},
});

/**
 * Wraps the app and keeps track of who is logged in.
 * user is null when logged out, or the user's data when logged in
 */
export function AuthProvider({ children }) {
  const location = useLocation();
  const [user, setUser] = useState(null); // null = logged out
  const [loading, setLoading] = useState(true); // true = checking auth status
  
  useEffect(() => {
    let cancelled = false;
    fetch(`${BASE_URL}/src/pages/private/get_auth_status.php`, 
      { credentials: 'include' })
      .then(res => (res.ok ? res.json() : { authenticated: false}))
      .catch(() => ({ authenticated: false }))
      .then(data => {
        if(cancelled) return;
        setUser(data.authenticated ? data.user ?? {} : null);
        setLoading(false);
      });
      return () => { cancelled = true };
  }, [location.pathname]);

  //Call after a successful login, passing in the user's data
  const login = (userData) => setUser(userData);

  //Clearing the user logs them out
  const logout = async (reason) => {
    setUser(null);

    try {
      const response = await fetch(
        `${BASE_URL}/src/pages/private/close_session.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reason,
          }),
        },
      );

      const result = await response.json();
      if (!response.ok || !result) {
        console.error("Failed to close session:", result);
      } else {
        console.log("Session closed successfully:", result);
        const actions = result.actions;
        actions.forEach((action) => {
          console.log("Action:", action);
        });
      }
    } catch (error) {
      console.error("Error closing session:", error);
    }
  };

  //Everything in value is what components receive from useAuth()
  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

//Shortcut so components can write useAuth() instead of useContext(AuthContext)
export function useAuth() {
  return useContext(AuthContext);
}
