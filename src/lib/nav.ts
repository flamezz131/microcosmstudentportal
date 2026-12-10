/** Which top-level navigation item is active for a path (dropdown children count toward their parent). */
export function activeGroup(pathname: string): string | null {
  if (pathname === "/") return "Home";
  if (pathname.startsWith("/about")) return "The Institution";
  if (pathname.startsWith("/programs") || pathname.startsWith("/amplified-tracks") || pathname.startsWith("/students")) return "Capabilities";
  if (pathname.startsWith("/achievements") || pathname.startsWith("/events")) return "Results";
  if (pathname.startsWith("/projects")) return "Solutions";
  return null;
}
