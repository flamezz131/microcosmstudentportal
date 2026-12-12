import { lazy, type ComponentType, type ReactNode } from "react";
import { RequireSession } from "@/app/RequireSession";

type Module = Record<string, unknown>;

/** A signed-in page, loaded when first opened. `name` is the export to use and `props` go to the page. */
export function page<P extends object>(load: () => Promise<Module>, name = "default", props?: P): ReactNode {
  const Page = lazy(async () => ({ default: (await load())[name] as ComponentType<P> }));
  return (
    <RequireSession>
      <Page {...((props ?? {}) as P)} />
    </RequireSession>
  );
}

/** The files behind the shared screens. Each is its own download. */
export const screens = {
  lists: () => import("@/modules/workspace/pages/ListPages"),
  work: () => import("@/modules/workspace/pages/WorkPages"),
  projects: () => import("@/modules/workspace/pages/ProjectsPage"),
  project: () => import("@/modules/workspace/pages/ProjectPage"),
  calendar: () => import("@/modules/workspace/pages/CalendarPage"),
  system: () => import("@/modules/workspace/pages/SystemPages"),
  team: () => import("@/modules/workspace/pages/TeamPages"),
};
