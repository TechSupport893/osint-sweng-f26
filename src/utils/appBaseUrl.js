const ROUTES = new Set([
  "account-settings",
  "forgot-password",
  "history",
  "login",
  "register",
  "reset-password",
  "results",
  "verify-email",
]);

export function getAppBaseUrl() {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];
  const branch =
    firstSegment && (segments.length > 1 || !ROUTES.has(firstSegment))
      ? `/${firstSegment}`
      : "";

  return `${window.location.origin}${branch}`;
}
