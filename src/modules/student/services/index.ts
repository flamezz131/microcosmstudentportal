import { dataChanged, dataVersion, onDataChanged } from "@/services/live";
import type { StudentApi } from "../types";
import { createHttpStudentApi } from "./httpApi";
import { createMockStudentApi } from "./mockApi";

/**
 * The one place that picks the service.
 *   VITE_USE_MOCKS=true  (default) → practice service, nothing leaves the browser
 *   VITE_USE_MOCKS=false           → FastAPI at VITE_API_BASE_URL
 */
const useMocks = import.meta.env.VITE_USE_MOCKS !== "false";
const baseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "http://127.0.0.1:8000/api/v1";

export const mockService = createMockStudentApi();
/** Calls that change something. After one succeeds, every open screen loads its data again. */
const changes = ["updateProfile", "updateTask", "addTaskComment", "submitTask", "submitWeeklyProgress", "respondToEvent", "markNotificationRead", "markAllNotificationsRead"] as const;

function withRefresh(api: StudentApi): StudentApi {
  const out = { ...api } as Record<string, unknown>;
  for (const name of changes) {
    const call = api[name] as (...args: unknown[]) => Promise<unknown>;
    out[name] = async (...args: unknown[]) => {
      const result = await call(...args);
      dataChanged();
      return result;
    };
  }
  return out as unknown as StudentApi;
}

export const studentApi: StudentApi = useMocks
  ? mockService.api
  : withRefresh(createHttpStudentApi(baseUrl));

/** Subscribe to data changes: the practice store, or the shared "something was saved" signal. */
export function subscribeToStudentData(listener: () => void): () => void {
  return useMocks ? mockService.subscribe(listener) : onDataChanged(listener);
}
export function studentDataVersion(): number {
  return useMocks ? mockService.getVersion() : dataVersion();
}
export { ApiError } from "./errors";
