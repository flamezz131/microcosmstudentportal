/** Which top-level navigation item is active for a path (dropdown children count toward their parent). */
export function activeGroup(pathname: string): string | null {
  if (pathname === "/") return "Home";
  if (pathname.startsWith("/about")) return "About";
  if (pathname.startsWith("/programs") || pathname.startsWith("/amplified-tracks") || pathname.startsWith("/students")) return "Programs";
  if (pathname.startsWith("/achievements") || pathname.startsWith("/events")) return "Impact";
  if (pathname.startsWith("/projects")) return "Projects";
  return null;
}
