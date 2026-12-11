import { beforeEach, describe, expect, it } from "vitest";
import { todayISO } from "./dates";
import { createMockStudentApi } from "./mockApi";

const service = createMockStudentApi({ delayMs: 0 });
const api = service.api;

beforeEach(() => service.reset());

describe("student service: tasks", () => {
  it("starts a task and keeps progress between 0 and 100", async () => {
    const t = await api.updateTask("t-03", { status: "in_progress" });
    expect(t.status).toBe("in_progress");
    const done = await api.updateTask("t-03", { progress: 250 });
    expect(done.progress).toBe(100);
  });

  it("refuses to let a student approve a task", async () => {
    await expect(
      api.updateTask("t-03", { status: "approved" }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("refuses status jumps that are not allowed", async () => {
    await expect(
      api.updateTask("t-05", { status: "in_progress" }),
    ).rejects.toMatchObject({ status: 409 }); // already submitted
    await expect(
      api.updateTask("t-02", { progress: 10 }),
    ).rejects.toMatchObject({ status: 409 }); // already approved
  });

  it("shows a late open task as overdue", async () => {
    expect((await api.getTask("t-09")).status).toBe("overdue");
  });

  it("needs a note, and valid links, before a submission", async () => {
    await expect(
      api.submitTask("t-01", { note: "", evidenceLinks: [] }),
    ).rejects.toMatchObject({ status: 422 });
    await expect(
      api.submitTask("t-01", {
        note: "Done with 50 images",
        evidenceLinks: ["not-a-link"],
      }),
    ).rejects.toMatchObject({ status: 422 });
  });

  it("does not accept a submission before the task is started", async () => {
    await expect(
      api.submitTask("t-03", { note: "Finished early", evidenceLinks: [] }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("submits, locks the task, then allows a resubmission after changes are requested", async () => {
    const sent = await api.submitTask("t-01", {
      note: "Labelled all 50 images",
      evidenceLinks: ["https://example.com/labels"],
    });
    expect(sent.status).toBe("submitted");
    expect(sent.submissions).toHaveLength(1);
    await expect(
      api.submitTask("t-01", { note: "Again, by mistake", evidenceLinks: [] }),
    ).rejects.toMatchObject({ status: 409 });

    service._mentorReview(
      "t-01",
      "needs_changes",
      "Add the farm name to each label.",
    );
    const back = await api.getTask("t-01");
    expect(back.status).toBe("needs_changes");
    const again = await api.submitTask("t-01", {
      note: "Added farm names",
      evidenceLinks: [],
    });
    expect(again.submissions.map((s) => s.version)).toEqual([1, 2]);
  });

  it("returns 404 for a task that is not the student's", async () => {
    await expect(api.getTask("someone-elses-task")).rejects.toMatchObject({
      status: 404,
    });
  });

  it("adds comments and rejects empty ones", async () => {
    const t = await api.addTaskComment("t-01", "  Started with farm A  ");
    expect(t.comments.at(-1)?.text).toBe("Started with farm A");
    await expect(api.addTaskComment("t-01", "   ")).rejects.toMatchObject({
      status: 422,
    });
  });
});

describe("student service: progress", () => {
  const input = {
    weekStart: "",
    workCompleted: "Labelled 50 images",
    tasksPending: "",
    challenges: "",
    skillsLearned: "Labelling, teamwork",
    projectContributions: "",
    nextWeekPlan: "Check farm B labels",
    evidenceLinks: [],
    hours: 5,
  };

  it("accepts one update per week and refuses a second", async () => {
    const before = (await api.listWeeklyProgress()).length;
    const first = await api.submitWeeklyProgress({
      ...input,
      weekStart: todayISO(),
    });
    expect((await api.listWeeklyProgress()).length).toBe(before + 1);
    await expect(
      api.submitWeeklyProgress({ ...input, weekStart: first.weekStart }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("refuses empty work, a future week and impossible hours", async () => {
    await expect(
      api.submitWeeklyProgress({
        ...input,
        weekStart: "2020-01-06",
        workCompleted: "",
      }),
    ).rejects.toMatchObject({ status: 422 });
    await expect(
      api.submitWeeklyProgress({ ...input, weekStart: "2999-01-04" }),
    ).rejects.toMatchObject({ status: 422 });
    await expect(
      api.submitWeeklyProgress({
        ...input,
        weekStart: "2020-01-06",
        hours: 200,
      }),
    ).rejects.toMatchObject({ status: 422 });
  });

  it("builds the monthly view from the weekly updates", async () => {
    const months = await api.listMonthlyProgress();
    expect(months.length).toBeGreaterThan(0);
    expect(months.reduce((s, m) => s + m.weeklyUpdates, 0)).toBe(
      (await api.listWeeklyProgress()).length,
    );
  });
});

describe("student service: events", () => {
  it("walks interested → registered, and blocks attendance before the event", async () => {
    await api.respondToEvent("ev-data-workshop", "interested");
    const reg = await api.respondToEvent("ev-data-workshop", "registered");
    expect(reg.myStatus).toBe("registered");
    await expect(
      api.respondToEvent("ev-data-workshop", "attended"),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("asks for evidence links once the student attended", async () => {
    await expect(
      api.respondToEvent("ev-orientation", "evidence_submitted", []),
    ).rejects.toMatchObject({ status: 409 });
    const done = await api.respondToEvent(
      "ev-orientation",
      "evidence_submitted",
      ["https://example.com/photo"],
    );
    expect(done.myStatus).toBe("evidence_submitted");
    expect(done.evidenceLinks).toContain("https://example.com/photo");
  });

  it("returns 404 for an unknown event", async () => {
    await expect(api.getEvent("nope")).rejects.toMatchObject({ status: 404 });
  });
});

describe("student service: profile, notifications, dashboard", () => {
  it("changes only the fields a student may change", async () => {
    const p = await api.updateProfile({
      bio: "New bio",
      skills: ["Python", " Python ", "SQL"],
    });
    expect(p.bio).toBe("New bio");
    expect(p.skills).toEqual(["Python", "SQL"]);
    expect(p.email).toBe("demo.student@example.edu");
    await expect(
      api.updateProfile({ github: "github.com/no-scheme" }),
    ).rejects.toMatchObject({ status: 422 });
  });

  it("marks notifications as read", async () => {
    const before = (await api.listNotifications()).filter(
      (n) => !n.read,
    ).length;
    expect(before).toBeGreaterThan(0);
    await api.markNotificationRead("n-01");
    expect((await api.listNotifications()).filter((n) => !n.read).length).toBe(
      before - 1,
    );
    await api.markAllNotificationsRead();
    expect((await api.listNotifications()).every((n) => n.read)).toBe(true);
  });

  it("builds the dashboard and the report from the same records", async () => {
    const d = await api.getDashboard();
    const r = await api.getReport();
    expect(d.profile.name).toBe("Demo Student");
    expect(d.weeklyChart).toHaveLength(6);
    expect(d.nextActions.length).toBeGreaterThan(0);
    expect(r.taskStats.total).toBe((await api.listTasks()).length);
    expect(r.totalHours).toBe(
      (await api.listWeeklyProgress()).reduce((s, w) => s + w.hours, 0),
    );
  });

  it("works out milestone progress from tasks", async () => {
    const ms = await api.listMilestones();
    const guide = ms.find((m) => m.id === "m-ele-1");
    expect(guide?.reached).toBe(true);
    expect(guide?.progress).toBe(100);
    expect(ms.find((m) => m.id === "m-hum-1")?.progress).toBe(0);
  });
});

describe("student service: proof files", () => {
  const png = (name = "proof.png", size = 64) =>
    new File([new Uint8Array(size)], name, { type: "image/png" });

  it("uploads a file, then lets it be attached to a submission and opened again", async () => {
    const up = await api.uploadFile(png());
    expect(up.link).toBe(`portal-file:${up.id}/proof.png`);
    const sent = await api.submitTask("t-01", {
      note: "Labelled all 50 images",
      evidenceLinks: [up.link, "https://example.com/labels"],
    });
    expect(sent.submissions[0]?.evidenceLinks).toContain(up.link);
    const blob = await api.downloadFile(up.link);
    expect(blob.size).toBe(64);
  });

  it("refuses wrong types, empty files and big files", async () => {
    await expect(api.uploadFile(png("run.exe"))).rejects.toMatchObject({
      status: 422,
    });
    await expect(api.uploadFile(png("empty.png", 0))).rejects.toMatchObject({
      status: 422,
    });
    await expect(
      api.uploadFile(png("big.png", 5 * 1024 * 1024 + 1)),
    ).rejects.toMatchObject({ status: 422 });
  });

  it("refuses a file link that was never uploaded", async () => {
    await expect(
      api.submitTask("t-01", {
        note: "Labelled all 50 images",
        evidenceLinks: ["portal-file:made-up/x.png"],
      }),
    ).rejects.toMatchObject({ status: 422 });
    await expect(
      api.downloadFile("portal-file:made-up/x.png"),
    ).rejects.toMatchObject({ status: 404 });
  });
});
