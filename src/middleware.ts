// Explicit middleware not required — route-level `currentUser` checks in
// layouts and pages enforce auth. Kept here as an extension point.
export { default } from "next-auth/middleware";
export const config = { matcher: [] };
