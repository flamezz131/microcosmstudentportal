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
export const studentApi: StudentApi = useMocks
  ? mockService.api
  : createHttpStudentApi(baseUrl);

/** Subscribe to data changes. The HTTP service has no live store, so screens refetch after each action instead. */
export function subscribeToStudentData(listener: () => void): () => void {
  return useMocks ? mockService.subscribe(listener) : () => {};
}
export function studentDataVersion(): number {
  return useMocks ? mockService.getVersion() : 0;
}
export { ApiError } from "./errors";
