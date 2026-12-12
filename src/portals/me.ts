import { createContext, useContext } from "react";
import type { Me } from "./types";

export const MeContext = createContext<Me | null>(null);

/** The signed-in person. Available on every page inside the portal layout. */
export function useMe(): Me {
  const me = useContext(MeContext);
  if (!me) throw new Error("useMe must be used inside the portal layout");
  return me;
}

export const designationNames = { student: "Student", team_lead: "Team lead", student_mentor: "Student mentor", staff_mentor: "Staff mentor", admin: "Administrator" };
