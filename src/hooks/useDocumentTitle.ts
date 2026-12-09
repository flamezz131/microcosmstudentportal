import { useEffect } from "react";
import { site } from "@/data/site";

/** Set the browser tab title for the current page. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : `${site.name} · ${site.organization}`;
  }, [title]);
}
