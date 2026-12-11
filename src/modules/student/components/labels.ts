import type { RegistrationStatus, TaskStatus } from "../types";

export const taskStatusLabels: Record<TaskStatus, string> = {
  assigned: "Assigned",
  in_progress: "In progress",
  submitted: "Submitted",
  needs_changes: "Needs changes",
  approved: "Approved",
  blocked: "Blocked",
  overdue: "Overdue",
};

export const statusLabel = (s: TaskStatus) => taskStatusLabels[s];

export const registrationLabel: Record<RegistrationStatus, string> = {
  interested: "Interested",
  registered: "Registered",
  attended: "Attended",
  evidence_submitted: "Evidence sent",
};
