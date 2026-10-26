import { createContext, useContext, useState } from "react";

//Shared login state for use of the whole program. Any component 
// inside <AuthProvider> can read it by calling useAuth()
const AuthContext = createContext({ user: null, isLoggedIn: false, login: () => {}, logout: () => {} });

/**
 * Wraps the app and keeps track of who is logged in. 
 * user is null when logged out, or the user's data when logged in 
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = logged out

  //Call after a successful login, passing in the user's data
  const login = (userData) => setUser(userData);

  //Clearing the user logs them out
  const logout = () => setUser(null);

  //Everything in value is what components receive from useAuth()
  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

//Shortcut so components can write useAuth() instead of useContext(AuthContext)
export function useAuth() {
  return useContext(AuthContext);
}
