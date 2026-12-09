import { achievements } from "@/data/achievements";
import { events } from "@/data/events";
import { metrics } from "@/data/metrics";
import { projects } from "@/data/projects";
import { students } from "@/data/students";
import type { Achievement, Metric, PortalEvent, Project, Student } from "@/types";

/**
 * Content service. Components call these async functions and never import
 * mock data directly for lists, so replacing mocks with `apiRequest` later
 * changes only this file. The short delay makes loading states visible in dev.
 */
const MOCK_LATENCY_MS = 250;

function mock<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), MOCK_LATENCY_MS));
}

export const contentService = {
  listProjects: (): Promise<Project[]> => mock(projects),
  getProject: async (slug: string): Promise<Project | null> => (await mock(projects)).find((p) => p.slug === slug) ?? null,
  listStudents: (): Promise<Student[]> => mock(students),
  getStudent: async (id: string): Promise<Student | null> => (await mock(students)).find((s) => s.id === id) ?? null,
  listAchievements: (): Promise<Achievement[]> => mock(achievements),
  listEvents: async (): Promise<PortalEvent[]> =>
    (await mock(events)).sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999")),
  listMetrics: (): Promise<Metric[]> => mock(metrics),
};
