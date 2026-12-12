/**
 * Typed access to build-time configuration.
 *
 * VITE_* variables are compiled into public JavaScript: they may hold URLs and
 * feature flags only, never secrets. See .env.example.
 */
function readBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === "") return fallback;
  return value.toLowerCase() === "true";
}

export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://127.0.0.1:8000/api/v1",
  useMocks: readBool(import.meta.env.VITE_USE_MOCKS as string | undefined, true),
  demoMode: readBool(import.meta.env.VITE_DEMO_MODE as string | undefined, true),
} as const;

/** Practice mode: sample data for one student, nothing shared. Only the student app has it. */
export const usesMocks = env.useMocks;
