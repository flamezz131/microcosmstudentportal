import { useLayoutEffect } from "react";

/** Switches the page to the portal colours (globals.css) while a portal layout is on screen. */
export function usePortalArea(): void {
  useLayoutEffect(() => {
    document.documentElement.dataset.area = "portal";
    return () => {
      delete document.documentElement.dataset.area;
    };
  }, []);
}
