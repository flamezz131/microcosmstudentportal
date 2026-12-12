import { matchRoutes, type RouteObject } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { portal as admin } from "./admin/config";
import { routes as adminRoutes } from "./admin/routes";
import { portal as mentor } from "./mentor/config";
import { routes as mentorRoutes } from "./mentor/routes";
import { portal as student } from "./student/config";
import { routes as studentRoutes } from "./student/routes";
import type { Designation, Me, PortalConfig } from "./types";

const person = (designation: Designation, leads = 0): Me => ({
  id: "x",
  name: "X",
  role: designation === "admin" ? "admin" : designation === "staff_mentor" ? "mentor" : "student",
  designation,
  leads: Array.from({ length: leads }, (_, i) => ({ id: `p${i}`, title: "P" })),
  mentors: [],
  works: [],
});
const cases: [string, PortalConfig, RouteObject[], Me][] = [
  ["student", student, studentRoutes, person("student")],
  ["team lead", student, studentRoutes, person("team_lead", 1)],
  ["staff mentor", mentor, mentorRoutes, person("staff_mentor")],
  ["student mentor", mentor, mentorRoutes, person("student_mentor")],
  ["student mentor who leads", mentor, mentorRoutes, person("student_mentor", 1)],
  ["admin", admin, adminRoutes, person("admin")],
];

describe("portal tabs", () => {
  it.each(cases)("%s has five working tabs plus Events, and every view opens a page", (_, config, routes, me) => {
    const tabs = config.tabs(me);
    expect(tabs).toHaveLength(6);
    expect(tabs.at(-1)?.label).toBe("Events");
    const views = tabs.flatMap((t) => t.views.map((v) => v.to));
    expect(new Set(views).size).toBe(views.length);
    for (const to of [config.home, ...views]) {
      const found = matchRoutes(routes, to)?.at(-1)?.route.path;
      expect(found, to).toBe(to);
    }
  });

  it("gives the Team Lead tab only to people who lead", () => {
    const labels = (c: PortalConfig, me: Me) => c.tabs(me).map((t) => t.label);
    expect(labels(student, person("student"))).not.toContain("Team Lead");
    expect(labels(student, person("team_lead", 1))).toContain("Team Lead");
    expect(labels(mentor, person("staff_mentor"))).not.toContain("Team Lead");
    expect(labels(mentor, person("student_mentor", 1))).toContain("Team Lead");
  });

  it("has no mentor or admin page in the student app", () => {
    for (const path of ["/mentor", "/mentor/dashboard", "/admin", "/admin/dashboard", "/home", "/people", "/audit", "/analytics"]) {
      expect(matchRoutes(studentRoutes as RouteObject[], path)?.at(-1)?.route.path, path).toBe("*");
    }
  });
});
