/**
 * Types for the Student Portal module.
 * They follow the shared contract in docs/API_CONTRACT.md. The backend sends the same
 * field names in camelCase (Pydantic alias generator), so no mapping is needed.
 */

import type { Role } from "@/types";

/** The seven task statuses shared by the whole portal. Do not add or rename any. */
export type TaskStatus =
  | "assigned"
  | "in_progress"
  | "submitted"
  | "needs_changes"
  | "approved"
  | "blocked"
  | "overdue";

export const taskStatuses: TaskStatus[] = [
  "assigned",
  "in_progress",
  "submitted",
  "needs_changes",
  "approved",
  "blocked",
  "overdue",
];

export type Priority = "low" | "medium" | "high";

export interface StudentProfileData {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  department: string;
  year: string;
  headline: string;
  bio: string;
  skills: string[];
  interests: string[];
  github: string;
  linkedin: string;
  phone: string;
  /** Uploaded profile photo (server mode only). */
  photoId?: string | null;
}

/** The only fields a student may change on their own profile. */
export type ProfileUpdate = Partial<
  Pick<
    StudentProfileData,
    | "bio"
    | "skills"
    | "interests"
    | "github"
    | "linkedin"
    | "phone"
    | "headline"
  >
>;

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  dueDate: string;
  /** Percent, worked out from the tasks inside it. */
  progress: number;
  taskIds: string[];
  reached: boolean;
}

export interface ProjectSummary {
  id: string;
  title: string;
  summary: string;
  status: "Active" | "Planning" | "Completed";
  myRole: string;
  mentors: string[];
  progress: number;
  openTasks: number;
  nextMilestone: string | null;
  featured: boolean;
}

export interface ProjectDetail extends ProjectSummary {
  description: string;
  objectives: string[];
  team: { name: string; role: string }[];
  milestones: Milestone[];
  tasks: TaskSummary[];
  startDate: string;
}

export interface TaskSummary {
  id: string;
  projectId: string;
  projectTitle: string;
  milestoneId: string | null;
  title: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string;
  progress: number;
}

export interface TaskComment {
  id: string;
  author: string;
  authorRole: Role;
  text: string;
  createdAt: string;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  version: number;
  note: string;
  evidenceLinks: string[];
  submittedAt: string;
}

export interface TaskReview {
  id: string;
  taskId: string;
  mentor: string;
  decision: "approved" | "needs_changes" | "comment";
  /** "leader" = checked by the leader, "mentor" (or missing) = the final evaluation. */
  stage?: "leader" | "mentor";
  scores?: Record<string, number>;
  text: string;
  createdAt: string;
}

export interface TaskDetail extends TaskSummary {
  description: string;
  assignedBy: string;
  createdAt: string;
  comments: TaskComment[];
  submissions: TaskSubmission[];
  reviews: TaskReview[];
  /** Statuses the student is allowed to move this task to right now. */
  allowedStatuses: TaskStatus[];
}

/** What a student may change on a task: its status and its percent done. Nothing else. */
export interface TaskChange {
  status?: TaskStatus;
  progress?: number;
}

/** A file the student uploaded as proof. `link` goes into `evidenceLinks`. */
export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  link: string;
}

export interface SubmissionInput {
  note: string;
  evidenceLinks: string[];
}

export interface WeeklyProgressInput {
  projectId?: string | null;
  weekStart: string;
  workCompleted: string;
  tasksPending: string;
  challenges: string;
  skillsLearned: string;
  projectContributions: string;
  nextWeekPlan: string;
  evidenceLinks: string[];
  hours: number;
}

export interface WeeklyProgress extends WeeklyProgressInput {
  id: string;
  feedback?: { id: string; author: string; text: string; createdAt: string }[];
  submittedAt: string;
}

export interface MonthlyProgress {
  month: string; // yyyy-mm
  label: string;
  weeklyUpdates: number;
  hours: number;
  tasksCompleted: number;
  milestonesReached: number;
  skillsLearned: string[];
  highlights: string[];
  /** Percent of the monthly plan finished. */
  planProgress: number;
}

export type EventCategory =
  | "External competition"
  | "Hackathon"
  | "Conference"
  | "Workshop"
  | "Project opportunity"
  | "Microcosm event"
  | "Meeting or review";

export const eventCategories: EventCategory[] = [
  "External competition",
  "Hackathon",
  "Conference",
  "Workshop",
  "Project opportunity",
  "Microcosm event",
  "Meeting or review",
];

export type RegistrationStatus =
  "interested" | "registered" | "attended" | "evidence_submitted";

export interface StudentEvent {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  startDate: string;
  endDate: string | null;
  mode: "On campus" | "Online" | "Hybrid";
  location: string;
  organizer: string;
  eligibility: string;
  registrationDeadline: string | null;
  link: string | null;
  /** Student's own status for this event, or null when they have not responded. */
  myStatus: RegistrationStatus | null;
  evidenceLinks: string[];
}

export type NotificationType =
  | "task_assigned"
  | "task_due_soon"
  | "task_overdue"
  | "feedback_received"
  | "task_approved"
  | "changes_requested"
  | "milestone_due"
  | "event_deadline"
  | "achievement_earned"
  | "project_update"
  | "weekly_report_due"
  | "deliverable_due"
  | "review_waiting"
  | "blocker"
  | "meeting"
  | "account_pending"
  | "event_new";

export interface PortalNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface StudentAchievement {
  id: string;
  title: string;
  kind: "Certificate" | "Badge" | "Award" | "Contribution";
  awardedAt: string;
  description: string;
  projectTitle: string | null;
}

export interface ActivityItem {
  id: string;
  text: string;
  at: string;
  kind: "task" | "progress" | "event" | "feedback" | "achievement";
}

export interface WeeklyChartPoint {
  label: string;
  hours: number;
  tasksDone: number;
}

export interface DashboardData {
  profile: StudentProfileData;
  tasksDueThisWeek: TaskSummary[];
  overdueCount: number;
  activeProjects: ProjectSummary[];
  monthlyMilestones: { reached: number; total: number; percent: number };
  weeklyTasks: { done: number; total: number; percent: number };
  overallProgress: number;
  upcomingEvents: StudentEvent[];
  unreadNotifications: number;
  recentFeedback: TaskReview[];
  weeklyChart: WeeklyChartPoint[];
  timeline: ActivityItem[];
  nextActions: { title: string; meta: string; to: string }[];
  eventsJoined: number;
}

export interface StudentReport {
  generatedAt: string;
  periodLabel: string;
  student: StudentProfileData;
  taskStats: {
    total: number;
    approved: number;
    submitted: number;
    inProgress: number;
    overdue: number;
  };
  projects: { title: string; role: string; progress: number }[];
  milestones: { title: string; project: string; reached: boolean }[];
  weekly: WeeklyProgress[];
  monthly: MonthlyProgress[];
  events: { title: string; date: string; status: RegistrationStatus }[];
  achievements: StudentAchievement[];
  feedback: TaskReview[];
  totalHours: number;
}

/** What every student-side service must offer. One mock and one HTTP version exist. */
export interface StudentApi {
  getDashboard(): Promise<DashboardData>;
  getProfile(): Promise<StudentProfileData>;
  updateProfile(update: ProfileUpdate): Promise<StudentProfileData>;
  listProjects(): Promise<ProjectSummary[]>;
  getProject(id: string): Promise<ProjectDetail>;
  listTasks(): Promise<TaskSummary[]>;
  getTask(id: string): Promise<TaskDetail>;
  updateTask(id: string, change: TaskChange): Promise<TaskDetail>;
  addTaskComment(id: string, text: string): Promise<TaskDetail>;
  submitTask(id: string, input: SubmissionInput): Promise<TaskDetail>;
  listMilestones(): Promise<Milestone[]>;
  listWeeklyProgress(): Promise<WeeklyProgress[]>;
  submitWeeklyProgress(input: WeeklyProgressInput): Promise<WeeklyProgress>;
  listMonthlyProgress(): Promise<MonthlyProgress[]>;
  listEvents(): Promise<StudentEvent[]>;
  getEvent(id: string): Promise<StudentEvent>;
  respondToEvent(
    id: string,
    status: RegistrationStatus,
    evidenceLinks?: string[],
  ): Promise<StudentEvent>;
  listNotifications(): Promise<PortalNotification[]>;
  markNotificationRead(id: string): Promise<PortalNotification>;
  markAllNotificationsRead(): Promise<void>;
  getReport(): Promise<StudentReport>;
  listAchievements(): Promise<StudentAchievement[]>;
  /** Upload a proof file (PDF, image, Word, Excel, PowerPoint, text or CSV, up to 5 MB). */
  uploadFile(file: File): Promise<UploadedFile>;
  /** Fetch an uploaded file so the student can open it. Only the owner (and their mentor) can. */
  downloadFile(link: string): Promise<Blob>;
}
