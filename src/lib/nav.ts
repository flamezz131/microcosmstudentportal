/** Which top-level navigation tab is active for a path (Events counts toward Results). */
export function activeGroup(pathname: string): string | null {
  if (pathname === "/") return "Home";
  if (pathname.startsWith("/achievements") || pathname.startsWith("/events")) return "Results";
  if (pathname.startsWith("/projects")) return "Projects";
  return null;
}
