import type { LucideIcon } from "lucide-react";
import type { Role } from "@/types";

interface ProjectRef {
  id: string;
  title: string;
}
export type Designation = "student" | "team_lead" | "student_mentor" | "staff_mentor" | "admin";

/** GET /me: the signed-in person and the running projects they lead, mentor and work in. */
export interface Me {
  id: string;
  name: string;
  role: Role;
  designation: Designation;
  leads: ProjectRef[];
  mentors: ProjectRef[];
  works: ProjectRef[];
}

export interface View {
  label: string;
  to: string;
}
/** One of the five tabs. Its views share the tab; `also` lists detail pages that belong to it. */
export interface Tab {
  label: string;
  icon: LucideIcon;
  views: View[];
  also?: string[];
}

export interface PortalConfig {
  id: Role;
  /** Where this app's signed-in pages live, for example "/student". Empty when the app is only a portal. */
  base: string;
  home: string;
  login: { title: string; intro: string; points: string[]; register: boolean };
  /** Sample accounts made by the demo seed, offered on the login page of a demo build. */
  samples: { label: string; email: string }[];
  /** Five working tabs, and Events last. */
  tabs: (me: Me) => Tab[];
}
