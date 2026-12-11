import { todayISO } from "./dates";
import type { RegistrationStatus, TaskStatus } from "../types";

/**
 * Business rules for the student side. The backend must enforce the same rules;
 * they are kept here in one small file so the mock and the tests share them.
 */

/** Statuses a student may move a task to, by the task's current status. "submitted" is reached only by submitting. */
const studentMoves: Record<TaskStatus, TaskStatus[]> = {
  assigned: ["in_progress", "blocked"],
  in_progress: ["blocked"],
  needs_changes: ["in_progress", "blocked"],
  blocked: ["in_progress"],
  overdue: ["in_progress", "blocked"],
  submitted: [],
  approved: [],
};

export function allowedStudentStatuses(current: TaskStatus): TaskStatus[] {
  return studentMoves[current];
}

/** A student can submit only work that has been started, or returned for changes. */
export function canSubmit(current: TaskStatus): boolean {
  return (
    current === "in_progress" ||
    current === "needs_changes" ||
    current === "overdue"
  );
}

/** Assigned or in-progress tasks past their due date show as overdue. */
export function effectiveStatus(
  status: TaskStatus,
  dueDate: string,
  today = todayISO(),
): TaskStatus {
  if ((status === "assigned" || status === "in_progress") && dueDate < today)
    return "overdue";
  return status;
}

export function isOpenStatus(status: TaskStatus): boolean {
  return status !== "approved" && status !== "submitted";
}

export function canRespondToEvent(
  current: RegistrationStatus | null,
  next: RegistrationStatus,
  event: { startDate: string; registrationDeadline: string | null },
  evidenceCount: number,
  today = todayISO(),
): string | null {
  const started = event.startDate <= today;
  if (next === "interested" || next === "registered") {
    if (current === "attended" || current === "evidence_submitted")
      return "You already took part in this event.";
    if (current === next) return "You already responded to this event.";
    if (current === "registered" && next === "interested")
      return "You are already registered.";
    if (started) return "This event has already started.";
    if (
      next === "registered" &&
      event.registrationDeadline &&
      event.registrationDeadline < today
    )
      return "Registration for this event has closed.";
    return null;
  }
  if (next === "attended") {
    if (current !== "registered") return "Register for the event first.";
    if (!started) return "You can mark attendance only after the event starts.";
    return null;
  }
  // evidence_submitted
  if (current !== "attended" && current !== "evidence_submitted")
    return "Mark the event as attended first.";
  if (evidenceCount < 1) return "Add at least one evidence link.";
  return null;
}
