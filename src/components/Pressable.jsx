import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';

export const Pressable = ({ onClick, children, disabled, styles }) => {

  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathExceptions = ["/login", "/register","/forgot-password", "/verify-email"];

  const resolvedDisabled = disabled ?? false;
  const resolvedStyles =
    styles ??
    `border bg-background-2 rounded-2xl px-4 text-lg font-bold ${
      resolvedDisabled
        ? "opacity-50 cursor-not-allowed"
        : "cursor-pointer"
    }`;

  // Creates the base URL using the current host and branch.
  const host = window.location.host;
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const branch = pathParts[0] ?? "";
  const BASE_URL = `http://${host}${branch ? "/" + branch : ""}`;

  const onPress = async (e) => {
    e.preventDefault();
    console.log(`current pathname: ${pathname}`);
    const response = await fetch(
      `${BASE_URL}/src/pages/private/check_inactive.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error(result.message);
      return false;
    }
    console.log(result.message);

    if(result.inactive && pathExceptions.filter((path) => path === pathname).length === 0) {
      console.warn("Account is inactive. Ending session");
      localStorage.clear();
      await logout("Session inactive");
      navigate("/login");
    }
    else {
      onClick();
    }
  };

  return (
    <button
      data-testid="pressable-button"
      onClick={(e) => onPress(e)}
      disabled={resolvedDisabled}
      className={resolvedStyles}
    >
      {children}
    </button>
  );
};
