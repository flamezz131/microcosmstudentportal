import { createSeed, type Database, type TaskRecord } from "../data/seed";
import type {
  ActivityItem,
  DashboardData,
  Milestone,
  MonthlyProgress,
  ProfileUpdate,
  ProjectSummary,
  RegistrationStatus,
  StudentApi,
  StudentEvent,
  StudentReport,
  SubmissionInput,
  TaskChange,
  TaskDetail,
  TaskStatus,
  TaskSummary,
  UploadedFile,
  WeeklyChartPoint,
  WeeklyProgress,
  WeeklyProgressInput,
} from "../types";
import {
  addDays,
  daysBetween,
  monthKey,
  monthLabel,
  todayISO,
  weekStart,
} from "./dates";
import { ApiError } from "./errors";
import {
  allowedStudentStatuses,
  canRespondToEvent,
  canSubmit,
  checkUpload,
  effectiveStatus,
  FILE_LINK_PREFIX,
  isEvidenceLink,
  isFileLink,
  isOpenStatus,
} from "./rules";

const clone = <T>(v: T): T => structuredClone(v);
const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/** Practice service: keeps everything in memory and follows the same rules as the real backend. */
export function createMockStudentApi(
  options: { studentName?: string; delayMs?: number } = {},
) {
  const { studentName = "Demo Student", delayMs = 120 } = options;
  let db: Database = createSeed(studentName);
  let version = 0;
  /** Files uploaded in practice mode live only in memory, keyed by their link. */
  const files = new Map<string, Blob>();
  let fileCounter = 0;
  const listeners = new Set<() => void>();

  const bump = () => {
    version += 1;
    listeners.forEach((l) => l());
  };
  const wait = () =>
    delayMs > 0
      ? new Promise<void>((r) => setTimeout(r, delayMs))
      : Promise.resolve();
  const note = (text: string, kind: ActivityItem["kind"]) => {
    db.activity.unshift({
      id: `ac-${Date.now()}-${db.activity.length}`,
      text,
      at: new Date().toISOString(),
      kind,
    });
  };

  const findTask = (id: string): TaskRecord => {
    const t = db.tasks.find((x) => x.id === id);
    if (!t) throw new ApiError(404, "Task not found");
    return t;
  };
  const projectTitle = (id: string) =>
    db.projects.find((p) => p.id === id)?.title ?? "Project";

  const summary = (t: TaskRecord): TaskSummary => ({
    id: t.id,
    projectId: t.projectId,
    projectTitle: projectTitle(t.projectId),
    milestoneId: t.milestoneId,
    title: t.title,
    status: effectiveStatus(t.status, t.dueDate),
    priority: t.priority,
    dueDate: t.dueDate,
    progress: t.status === "approved" ? 100 : t.progress,
  });

  const detail = (t: TaskRecord): TaskDetail => {
    const status = effectiveStatus(t.status, t.dueDate);
    return clone({
      ...summary(t),
      description: t.description,
      assignedBy: t.assignedBy,
      createdAt: t.createdAt,
      comments: t.comments,
      submissions: t.submissions,
      reviews: t.reviews,
      allowedStatuses: allowedStudentStatuses(status),
    });
  };

  const taskPercent = (t: TaskRecord) =>
    t.status === "approved" ? 100 : t.progress;
  const average = (nums: number[]) =>
    nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : 0;

  const milestoneOf = (m: Database["milestones"][number]): Milestone => {
    const inside = db.tasks.filter((t) => t.milestoneId === m.id);
    return {
      id: m.id,
      projectId: m.projectId,
      title: m.title,
      dueDate: m.dueDate,
      taskIds: inside.map((t) => t.id),
      progress: average(inside.map(taskPercent)),
      reached:
        inside.length > 0 && inside.every((t) => t.status === "approved"),
    };
  };

  const projectSummary = (p: Database["projects"][number]): ProjectSummary => {
    const own = db.tasks.filter((t) => t.projectId === p.id);
    const next = db.milestones
      .filter((m) => m.projectId === p.id)
      .map(milestoneOf)
      .filter((m) => !m.reached)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
    return {
      id: p.id,
      title: p.title,
      summary: p.summary,
      status: p.status,
      myRole: p.myRole,
      mentors: [...p.mentors],
      progress: average(own.map(taskPercent)),
      openTasks: own.filter((t) => isOpenStatus(t.status)).length,
      nextMilestone: next ? next.title : null,
      featured: p.featured,
    };
  };

  const eventOf = (e: StudentEvent): StudentEvent => clone(e);

  const weeklyChart = (): WeeklyChartPoint[] => {
    const thisWeek = weekStart(todayISO());
    return Array.from({ length: 6 }, (_, i) => {
      const start = addDays(thisWeek, -7 * (5 - i));
      const end = addDays(start, 6);
      const hours = db.weekly
        .filter((w) => w.weekStart === start)
        .reduce((s, w) => s + w.hours, 0);
      const tasksDone = db.tasks.filter(
        (t) =>
          t.approvedAt &&
          t.approvedAt.slice(0, 10) >= start &&
          t.approvedAt.slice(0, 10) <= end,
      ).length;
      const label = new Date(`${start}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      });
      return { label, hours, tasksDone };
    });
  };

  const monthly = (): MonthlyProgress[] => {
    const keys = new Set<string>([monthKey(todayISO())]);
    db.weekly.forEach((w) => keys.add(monthKey(w.weekStart)));
    return [...keys]
      .sort()
      .reverse()
      .map((key) => {
        const weeks = db.weekly.filter((w) => monthKey(w.weekStart) === key);
        const dueThisMonth = db.tasks.filter(
          (t) => monthKey(t.dueDate) === key,
        );
        const doneThisMonth = dueThisMonth.filter(
          (t) => t.status === "approved",
        );
        const skills = new Set<string>();
        weeks.forEach((w) =>
          w.skillsLearned
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((s) => skills.add(s)),
        );
        return {
          month: key,
          label: monthLabel(key),
          weeklyUpdates: weeks.length,
          hours: weeks.reduce((s, w) => s + w.hours, 0),
          tasksCompleted: db.tasks.filter(
            (t) => t.approvedAt && monthKey(t.approvedAt.slice(0, 10)) === key,
          ).length,
          milestonesReached: db.milestones
            .map(milestoneOf)
            .filter((m) => m.reached && monthKey(m.dueDate) === key).length,
          skillsLearned: [...skills],
          highlights: weeks.map((w) => w.workCompleted),
          planProgress: dueThisMonth.length
            ? Math.round((doneThisMonth.length / dueThisMonth.length) * 100)
            : 0,
        };
      });
  };

  const api: StudentApi = {
    async getDashboard() {
      await wait();
      const today = todayISO();
      const weekEnd = addDays(today, 7);
      const all = db.tasks.map(summary);
      const due = all.filter(
        (t) =>
          isOpenStatus(t.status as TaskStatus) &&
          t.dueDate <= weekEnd &&
          t.status !== "blocked",
      );
      const milestones = db.milestones.map(milestoneOf);
      const reached = milestones.filter((m) => m.reached).length;
      const weeklyTasks = all.filter(
        (t) => t.dueDate <= weekEnd && t.dueDate >= addDays(today, -7),
      );
      const weeklyDone = weeklyTasks.filter(
        (t) => t.status === "approved" || t.status === "submitted",
      ).length;
      const unread = db.notifications.filter((n) => !n.read).length;
      const feedback = db.tasks
        .flatMap((t) => t.reviews)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3);
      const events = db.events
        .filter((e) => e.startDate >= today)
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .slice(0, 3);

      const actions: DashboardData["nextActions"] = [];
      const changes = all.find((t) => t.status === "needs_changes");
      if (changes)
        actions.push({
          title: `Fix: ${changes.title}`,
          meta: "Mentor asked for changes",
          to: `/student/tasks/${changes.id}`,
        });
      const overdue = all.find((t) => t.status === "overdue");
      if (overdue)
        actions.push({
          title: overdue.title,
          meta: "Overdue · finish or ask for help",
          to: `/student/tasks/${overdue.id}`,
        });
      const soon = [...due]
        .filter((t) => t.status === "in_progress")
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
      if (soon)
        actions.push({
          title: soon.title,
          meta: `${soon.projectTitle} · ${soon.progress}% done`,
          to: `/student/tasks/${soon.id}`,
        });
      const thisWeekStart = weekStart(today);
      if (!db.weekly.some((w) => w.weekStart === thisWeekStart))
        actions.push({
          title: "Send this week's progress update",
          meta: "Weekly update · due Friday",
          to: "/student/progress",
        });
      const openEvent = events.find(
        (e) =>
          e.myStatus === null &&
          (!e.registrationDeadline || e.registrationDeadline >= today),
      );
      if (openEvent)
        actions.push({
          title: `Look at: ${openEvent.title}`,
          meta: `Event · ${openEvent.category}`,
          to: `/student/events/${openEvent.id}`,
        });

      return clone({
        profile: db.profile,
        tasksDueThisWeek: due,
        overdueCount: all.filter((t) => t.status === "overdue").length,
        activeProjects: db.projects
          .filter((p) => p.status === "Active")
          .map(projectSummary),
        monthlyMilestones: {
          reached,
          total: milestones.length,
          percent: milestones.length
            ? Math.round((reached / milestones.length) * 100)
            : 0,
        },
        weeklyTasks: {
          done: weeklyDone,
          total: weeklyTasks.length,
          percent: weeklyTasks.length
            ? Math.round((weeklyDone / weeklyTasks.length) * 100)
            : 0,
        },
        overallProgress: average(
          db.projects
            .filter((p) => p.status === "Active")
            .map((p) => projectSummary(p).progress),
        ),
        upcomingEvents: events.map(eventOf),
        unreadNotifications: unread,
        recentFeedback: feedback,
        weeklyChart: weeklyChart(),
        timeline: [...db.activity]
          .sort((a, b) => b.at.localeCompare(a.at))
          .slice(0, 6),
        nextActions: actions.slice(0, 3),
        eventsJoined: db.events.filter(
          (e) =>
            e.myStatus === "attended" || e.myStatus === "evidence_submitted",
        ).length,
      });
    },

    async getProfile() {
      await wait();
      return clone(db.profile);
    },

    async updateProfile(update: ProfileUpdate) {
      await wait();
      const next = { ...db.profile };
      if (update.bio !== undefined) {
        if (update.bio.length > 500)
          throw new ApiError(422, "Bio must be 500 characters or fewer");
        next.bio = update.bio.trim();
      }
      if (update.headline !== undefined)
        next.headline = update.headline.trim().slice(0, 120);
      if (update.skills)
        next.skills = [
          ...new Set(update.skills.map((s) => s.trim()).filter(Boolean)),
        ].slice(0, 20);
      if (update.interests)
        next.interests = [
          ...new Set(update.interests.map((s) => s.trim()).filter(Boolean)),
        ].slice(0, 20);
      for (const key of ["github", "linkedin"] as const) {
        const value = update[key];
        if (value !== undefined) {
          if (value && !/^https?:\/\//i.test(value))
            throw new ApiError(
              422,
              `${key === "github" ? "GitHub" : "LinkedIn"} link must start with http:// or https://`,
            );
          next[key] = value.trim();
        }
      }
      if (update.phone !== undefined) {
        if (update.phone && !/^[+\d][\d\s-]{6,16}$/.test(update.phone))
          throw new ApiError(422, "Phone number looks wrong");
        next.phone = update.phone.trim();
      }
      db.profile = next;
      bump();
      return clone(next);
    },

    async listProjects() {
      await wait();
      return db.projects.map(projectSummary);
    },

    async getProject(id) {
      await wait();
      const p = db.projects.find((x) => x.id === id);
      if (!p) throw new ApiError(404, "Project not found");
      return clone({
        ...projectSummary(p),
        description: p.description,
        objectives: p.objectives,
        team: p.team,
        startDate: p.startDate,
        milestones: db.milestones
          .filter((m) => m.projectId === id)
          .map(milestoneOf),
        tasks: db.tasks.filter((t) => t.projectId === id).map(summary),
      });
    },

    async listTasks() {
      await wait();
      return db.tasks.map(summary);
    },

    async getTask(id) {
      await wait();
      return detail(findTask(id));
    },

    async updateTask(id, change: TaskChange) {
      await wait();
      const t = findTask(id);
      const current = effectiveStatus(t.status, t.dueDate);
      if (change.status !== undefined && change.status !== current) {
        if (change.status === "approved")
          throw new ApiError(403, "Only a mentor can approve a task");
        if (!allowedStudentStatuses(current).includes(change.status))
          throw new ApiError(
            409,
            `A task that is ${current.replace("_", " ")} cannot be moved to ${change.status.replace("_", " ")}`,
          );
        t.status = change.status;
        note(
          `Changed “${t.title}” to ${change.status.replace("_", " ")}`,
          "task",
        );
      }
      if (change.progress !== undefined) {
        if (!Number.isFinite(change.progress))
          throw new ApiError(422, "Progress must be a number");
        if (t.status === "submitted" || t.status === "approved")
          throw new ApiError(409, "This task is already submitted");
        t.progress = clamp(Math.round(change.progress), 0, 100);
        if (t.status === "assigned" && t.progress > 0) t.status = "in_progress";
      }
      bump();
      return detail(t);
    },

    async addTaskComment(id, text) {
      await wait();
      const t = findTask(id);
      const clean = text.trim();
      if (!clean) throw new ApiError(422, "Write a comment first");
      if (clean.length > 1000)
        throw new ApiError(422, "Comment must be 1000 characters or fewer");
      t.comments.push({
        id: `c-${Date.now()}`,
        author: db.profile.name,
        authorRole: "student",
        text: clean,
        createdAt: new Date().toISOString(),
      });
      bump();
      return detail(t);
    },

    async submitTask(id, input: SubmissionInput) {
      await wait();
      const t = findTask(id);
      const current = effectiveStatus(t.status, t.dueDate);
      if (!canSubmit(current)) {
        if (current === "submitted")
          throw new ApiError(
            409,
            "This task is already submitted. Wait for the mentor's review.",
          );
        if (current === "approved")
          throw new ApiError(409, "This task is already approved.");
        if (current === "blocked")
          throw new ApiError(
            409,
            "Move the task out of Blocked before submitting.",
          );
        throw new ApiError(409, "Start the task before submitting it.");
      }
      const note_ = input.note.trim();
      if (note_.length < 5)
        throw new ApiError(422, "Write a short note about what you did");
      const links = input.evidenceLinks.map((l) => l.trim()).filter(Boolean);
      for (const l of links)
        if (!isEvidenceLink(l) || (isFileLink(l) && !files.has(l)))
          throw new ApiError(
            422,
            "Evidence must be a link starting with http:// or https://, or a file you uploaded",
          );
      t.submissions.push({
        id: `s-${Date.now()}`,
        taskId: t.id,
        version: t.submissions.length + 1,
        note: note_,
        evidenceLinks: links,
        submittedAt: new Date().toISOString(),
      });
      t.status = "submitted";
      t.progress = 100;
      note(`Submitted “${t.title}”`, "task");
      bump();
      return detail(t);
    },

    async listMilestones() {
      await wait();
      return db.milestones
        .map(milestoneOf)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    },

    async listWeeklyProgress() {
      await wait();
      return clone(
        [...db.weekly].sort((a, b) => b.weekStart.localeCompare(a.weekStart)),
      );
    },

    async submitWeeklyProgress(input: WeeklyProgressInput) {
      await wait();
      const required: (keyof WeeklyProgressInput)[] = [
        "workCompleted",
        "nextWeekPlan",
      ];
      for (const k of required)
        if (String(input[k]).trim().length < 5)
          throw new ApiError(
            422,
            k === "workCompleted"
              ? "Tell us what you completed"
              : "Write your plan for next week",
          );
      if (!/^\d{4}-\d{2}-\d{2}$/.test(input.weekStart))
        throw new ApiError(422, "Pick a week");
      const start = weekStart(input.weekStart);
      if (start > weekStart(todayISO()))
        throw new ApiError(
          422,
          "You cannot report a week that has not started",
        );
      if (db.weekly.some((w) => w.weekStart === start && (w.projectId ?? null) === (input.projectId ?? null)))
        throw new ApiError(409, "You already sent an update for that week");
      if (!(input.hours >= 0 && input.hours <= 80))
        throw new ApiError(422, "Hours must be between 0 and 80");
      const links = input.evidenceLinks.map((l) => l.trim()).filter(Boolean);
      for (const l of links)
        if (!isEvidenceLink(l) || (isFileLink(l) && !files.has(l)))
          throw new ApiError(
            422,
            "Evidence must be a link starting with http:// or https://, or a file you uploaded",
          );
      const entry: WeeklyProgress = {
        ...input,
        id: `w-${Date.now()}`,
        weekStart: start,
        workCompleted: input.workCompleted.trim(),
        tasksPending: input.tasksPending.trim(),
        challenges: input.challenges.trim(),
        skillsLearned: input.skillsLearned.trim(),
        projectContributions: input.projectContributions.trim(),
        nextWeekPlan: input.nextWeekPlan.trim(),
        evidenceLinks: links,
        submittedAt: new Date().toISOString(),
      };
      db.weekly.push(entry);
      note("Sent the weekly progress update", "progress");
      bump();
      return clone(entry);
    },

    async listMonthlyProgress() {
      await wait();
      return monthly();
    },

    async listEvents() {
      await wait();
      return [...db.events]
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .map(eventOf);
    },

    async getEvent(id) {
      await wait();
      const e = db.events.find((x) => x.id === id);
      if (!e) throw new ApiError(404, "Event not found");
      return eventOf(e);
    },

    async uploadFile(file: File): Promise<UploadedFile> {
      await wait();
      const problem = checkUpload(file.name, file.size);
      if (problem) throw new ApiError(422, problem);
      const id = `mock-${++fileCounter}`;
      const name = file.name.replace(/[^\w.\- ()]/g, "_").slice(0, 120);
      const link = `${FILE_LINK_PREFIX}${id}/${name}`;
      files.set(link, file);
      return { id, name, size: file.size, link };
    },

    async downloadFile(link: string): Promise<Blob> {
      await wait();
      const blob = files.get(link);
      if (!blob) throw new ApiError(404, "File not found");
      return blob;
    },

    async respondToEvent(id, status: RegistrationStatus, evidenceLinks = []) {
      await wait();
      const e = db.events.find((x) => x.id === id);
      if (!e) throw new ApiError(404, "Event not found");
      const links = evidenceLinks.map((l) => l.trim()).filter(Boolean);
      for (const l of links)
        if (!isEvidenceLink(l) || (isFileLink(l) && !files.has(l)))
          throw new ApiError(
            422,
            "Evidence must be a link starting with http:// or https://, or a file you uploaded",
          );
      const all =
        status === "evidence_submitted"
          ? [...new Set([...e.evidenceLinks, ...links])]
          : e.evidenceLinks;
      const problem = canRespondToEvent(e.myStatus, status, e, all.length);
      if (problem) throw new ApiError(409, problem);
      e.myStatus = status;
      e.evidenceLinks = all;
      const verb = {
        interested: "Showed interest in",
        registered: "Registered for",
        attended: "Marked as attended:",
        evidence_submitted: "Sent evidence for",
      }[status];
      note(`${verb} ${e.title}`, "event");
      bump();
      return eventOf(e);
    },

    async listNotifications() {
      await wait();
      return clone(
        [...db.notifications].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        ),
      );
    },

    async markNotificationRead(id) {
      await wait();
      const n = db.notifications.find((x) => x.id === id);
      if (!n) throw new ApiError(404, "Notification not found");
      n.read = true;
      bump();
      return clone(n);
    },

    async markAllNotificationsRead() {
      await wait();
      db.notifications.forEach((n) => (n.read = true));
      bump();
    },

    async getReport() {
      await wait();
      const tasks = db.tasks.map(summary);
      const first = [...db.weekly].sort((a, b) =>
        a.weekStart.localeCompare(b.weekStart),
      )[0];
      const period = first
        ? `${monthLabel(monthKey(first.weekStart))} to ${monthLabel(monthKey(todayISO()))}`
        : monthLabel(monthKey(todayISO()));
      const report: StudentReport = {
        generatedAt: new Date().toISOString(),
        periodLabel: period,
        student: db.profile,
        taskStats: {
          total: tasks.length,
          approved: tasks.filter((t) => t.status === "approved").length,
          submitted: tasks.filter((t) => t.status === "submitted").length,
          inProgress: tasks.filter(
            (t) => t.status === "in_progress" || t.status === "needs_changes",
          ).length,
          overdue: tasks.filter((t) => t.status === "overdue").length,
        },
        projects: db.projects.map((p) => ({
          title: p.title,
          role: p.myRole,
          progress: projectSummary(p).progress,
        })),
        milestones: db.milestones.map((m) => ({
          title: m.title,
          project: projectTitle(m.projectId),
          reached: milestoneOf(m).reached,
        })),
        weekly: [...db.weekly].sort((a, b) =>
          b.weekStart.localeCompare(a.weekStart),
        ),
        monthly: monthly(),
        events: db.events
          .filter(
            (e) =>
              e.myStatus === "attended" || e.myStatus === "evidence_submitted",
          )
          .map((e) => ({
            title: e.title,
            date: e.startDate,
            status: e.myStatus as RegistrationStatus,
          })),
        achievements: db.achievements,
        feedback: db.tasks
          .flatMap((t) => t.reviews)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        totalHours: db.weekly.reduce((s, w) => s + w.hours, 0),
      };
      return clone(report);
    },

    async listAchievements() {
      await wait();
      return clone(
        [...db.achievements].sort((a, b) =>
          b.awardedAt.localeCompare(a.awardedAt),
        ),
      );
    },
  };

  return {
    api,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getVersion: () => version,
    /** For tests: put the sample data back and (optionally) rename the student. */
    reset(name = studentName) {
      db = createSeed(name);
      files.clear();
      bump();
    },
    /** For tests: act as a mentor reviewing a task (the student API cannot do this). */
    _mentorReview(
      taskId: string,
      decision: "approved" | "needs_changes",
      text: string,
    ) {
      const t = findTask(taskId);
      t.reviews.push({
        id: `r-${Date.now()}`,
        taskId,
        mentor: t.assignedBy,
        decision,
        text,
        createdAt: new Date().toISOString(),
      });
      t.status = decision === "approved" ? "approved" : "needs_changes";
      if (decision === "approved") {
        t.approvedAt = new Date().toISOString();
        t.progress = 100;
      }
      bump();
    },
    _daysUntil: (iso: string) => daysBetween(todayISO(), iso),
  };
}

export type MockStudentService = ReturnType<typeof createMockStudentApi>;
