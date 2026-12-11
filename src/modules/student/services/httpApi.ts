import type { StudentApi } from "../types";
import { ApiError } from "./errors";
import { FILE_LINK_PREFIX } from "./rules";

/**
 * Real service: talks to the FastAPI backend under /api/v1/student.
 * Every call sends the signed-in student's token. The backend, not this file,
 * decides what the student may see or change (see docs/API_CONTRACT.md).
 */
const TOKEN_KEY = "portal.accessToken";

function token(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function createHttpStudentApi(baseUrl: string): StudentApi {
  const root = `${baseUrl.replace(/\/$/, "")}/student`;
  const filesRoot = `${baseUrl.replace(/\/$/, "")}/files`;

  async function call<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" };
    const t = token();
    if (t) headers.Authorization = `Bearer ${t}`;
    if (body !== undefined && !(body instanceof FormData))
      headers["Content-Type"] = "application/json";
    let res: Response;
    try {
      res = await fetch(`${root}${path}`, {
        method,
        headers,
        body:
          body === undefined
            ? undefined
            : body instanceof FormData
              ? body
              : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(
        0,
        "Cannot reach the server. Check your connection and try again.",
      );
    }
    if (res.status === 204) return undefined as T;
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const detail = (data as { detail?: unknown } | null)?.detail;
      const message =
        typeof detail === "string"
          ? detail
          : res.status === 401
            ? "Please sign in again."
            : res.status === 403
              ? "You do not have access to this."
              : "Something went wrong.";
      throw new ApiError(res.status, message);
    }
    return data as T;
  }

  const id = encodeURIComponent;
  return {
    getDashboard: () => call("GET", "/dashboard"),
    getProfile: () => call("GET", "/profile"),
    updateProfile: (u) => call("PUT", "/profile", u),
    listProjects: () => call("GET", "/projects"),
    getProject: (p) => call("GET", `/projects/${id(p)}`),
    listTasks: () => call("GET", "/tasks"),
    getTask: (t) => call("GET", `/tasks/${id(t)}`),
    updateTask: (t, change) => call("PATCH", `/tasks/${id(t)}/status`, change),
    addTaskComment: (t, text) =>
      call("POST", `/tasks/${id(t)}/comments`, { text }),
    submitTask: (t, input) =>
      call("POST", `/tasks/${id(t)}/submissions`, input),
    listMilestones: () => call("GET", "/milestones"),
    listWeeklyProgress: () => call("GET", "/progress/weekly"),
    submitWeeklyProgress: (input) => call("POST", "/progress/weekly", input),
    listMonthlyProgress: () => call("GET", "/progress/monthly"),
    listEvents: () => call("GET", "/events"),
    getEvent: (e) => call("GET", `/events/${id(e)}`),
    respondToEvent: (e, status, evidenceLinks) =>
      call("POST", `/events/${id(e)}/register`, {
        status,
        evidenceLinks: evidenceLinks ?? [],
      }),
    listNotifications: () => call("GET", "/notifications"),
    markNotificationRead: (n) => call("PATCH", `/notifications/${id(n)}/read`),
    markAllNotificationsRead: () => call("POST", "/notifications/read-all"),
    getReport: () => call("GET", "/reports"),
    listAchievements: () => call("GET", "/achievements"),
    uploadFile: (file) => {
      const form = new FormData();
      form.append("file", file);
      return call("POST", "/files", form);
    },
    downloadFile: async (link) => {
      // link looks like "portal-file:<id>/<name>"; the server only needs the id.
      const fileId = link.slice(FILE_LINK_PREFIX.length).split("/")[0] ?? "";
      const headers: Record<string, string> = {};
      const t = token();
      if (t) headers.Authorization = `Bearer ${t}`;
      let res: Response;
      try {
        res = await fetch(`${filesRoot}/${id(fileId)}`, { headers });
      } catch {
        throw new ApiError(
          0,
          "Cannot reach the server. Check your connection and try again.",
        );
      }
      if (!res.ok)
        throw new ApiError(
          res.status,
          res.status === 404 ? "File not found" : "Could not open the file.",
        );
      return res.blob();
    },
  };
}
