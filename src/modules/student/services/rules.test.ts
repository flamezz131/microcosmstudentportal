import { describe, expect, it } from "vitest";
import {
  allowedStudentStatuses,
  canRespondToEvent,
  canSubmit,
  effectiveStatus,
} from "./rules";

describe("task rules", () => {
  it("never lets a student approve, and locks submitted and approved tasks", () => {
    for (const s of [
      "assigned",
      "in_progress",
      "needs_changes",
      "blocked",
      "overdue",
    ] as const) {
      expect(allowedStudentStatuses(s)).not.toContain("approved");
      expect(allowedStudentStatuses(s)).not.toContain("submitted");
    }
    expect(allowedStudentStatuses("submitted")).toEqual([]);
    expect(allowedStudentStatuses("approved")).toEqual([]);
  });

  it("lets a student submit only started or returned work", () => {
    expect(canSubmit("in_progress")).toBe(true);
    expect(canSubmit("needs_changes")).toBe(true);
    expect(canSubmit("assigned")).toBe(false);
    expect(canSubmit("blocked")).toBe(false);
    expect(canSubmit("submitted")).toBe(false);
    expect(canSubmit("approved")).toBe(false);
  });

  it("shows late open tasks as overdue", () => {
    expect(effectiveStatus("assigned", "2026-01-01", "2026-01-05")).toBe(
      "overdue",
    );
    expect(effectiveStatus("in_progress", "2026-01-01", "2026-01-05")).toBe(
      "overdue",
    );
    expect(effectiveStatus("submitted", "2026-01-01", "2026-01-05")).toBe(
      "submitted",
    );
    expect(effectiveStatus("assigned", "2026-01-05", "2026-01-05")).toBe(
      "assigned",
    );
  });
});

describe("event rules", () => {
  const future = {
    startDate: "2026-02-10",
    registrationDeadline: "2026-02-05",
  };
  const today = "2026-02-01";

  it("allows interest and registration before the deadline", () => {
    expect(canRespondToEvent(null, "interested", future, 0, today)).toBeNull();
    expect(
      canRespondToEvent("interested", "registered", future, 0, today),
    ).toBeNull();
  });

  it("blocks registration after the deadline or after the start", () => {
    expect(
      canRespondToEvent(null, "registered", future, 0, "2026-02-06"),
    ).toMatch(/closed/);
    expect(
      canRespondToEvent(null, "interested", future, 0, "2026-02-11"),
    ).toMatch(/started/);
  });

  it("needs registration before attendance, attendance before evidence, and a link for evidence", () => {
    expect(
      canRespondToEvent(null, "attended", future, 0, "2026-02-11"),
    ).toMatch(/Register/);
    expect(
      canRespondToEvent("registered", "attended", future, 0, today),
    ).toMatch(/after the event starts/);
    expect(
      canRespondToEvent("registered", "attended", future, 0, "2026-02-11"),
    ).toBeNull();
    expect(
      canRespondToEvent(
        "registered",
        "evidence_submitted",
        future,
        1,
        "2026-02-11",
      ),
    ).toMatch(/attended/);
    expect(
      canRespondToEvent(
        "attended",
        "evidence_submitted",
        future,
        0,
        "2026-02-11",
      ),
    ).toMatch(/evidence link/);
    expect(
      canRespondToEvent(
        "attended",
        "evidence_submitted",
        future,
        1,
        "2026-02-11",
      ),
    ).toBeNull();
  });
});
