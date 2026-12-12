import type { PortalNotification, Priority, RegistrationStatus, TaskStatus } from "@/modules/student/types";
import type { Designation } from "@/portals/types";
import type { Role } from "@/types";

/** Shapes sent by backend/app/modules/tracker/views.py. */
export type { PortalNotification, Priority, TaskStatus };

export interface PersonRef {
  id: string;
  name: string;
  role: Role;
}
export type TeamRole = "member" | "lead" | "mentor";
export type ProjectRole = TeamRole | "admin";
/** Which of a person's projects a list covers. "mine" is their own work only. */
export type Scope = "" | "mentor" | "lead" | "mine";
export type Health = "on_track" | "at_risk" | "delayed" | "not_started" | "completed" | "archived";

export interface ProjectRow {
  id: string;
  title: string;
  summary: string;
  status: "Active" | "Planning" | "Completed" | "Archived";
  startDate: string;
  endDate: string | null;
  health: Health;
  healthReasons: string[];
  stage: number;
  stageName: string;
  progress: number;
  students: number;
  leads: string[];
  /** What the signed-in person is in this project. */
  myRole: ProjectRole | null;
  mentors: string[];
  tasks: number;
  approvedTasks: number;
  overdueTasks: number;
  pendingReviews: number;
  deliverables: number;
  pendingDeliverables: number;
  milestones: number;
  milestonesReached: number;
  openIssues: number;
  nextMilestone: { title: string; dueDate: string } | null;
}

export interface Member extends PersonRef {
  teamRole: TeamRole;
  /** Works in the project and is also its student mentor. */
  isMentor: boolean;
  github: string;
  linkedin: string;
  memberRole: string;
  joinedAt: string;
  status: AccountStatus;
  tasks?: number;
  approvedTasks?: number;
  overdueTasks?: number;
}
export interface MilestoneRow {
  id: string;
  projectId: string;
  title: string;
  dueDate: string;
  tasks: number;
  approved: number;
  progress: number;
  reached: boolean;
}
export interface DeliverableRow {
  id: string;
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
  approvedAt: string | null;
  state: "approved" | "in_review" | "overdue" | "pending";
}
export interface WeekPlan {
  objectives: string[];
  expectedOutcome: string;
}
export interface ProjectDetail extends ProjectRow {
  description: string;
  objectives: string[];
  repoUrl: string;
  finalEvaluation: string;
  completedAt: string | null;
  archivedAt: string | null;
  lifecycle: string[];
  /** The signed-in person is a member or the lead here, so they hand in work. */
  works: boolean;
  team: Member[];
  milestoneList: MilestoneRow[];
  deliverableList: DeliverableRow[];
  taskList: TaskRow[];
  thisWeek: WeekPlan | null;
}

/** How the signed-in person may review this now: the first check, the final evaluation, or not at all. */
export type ReviewAs = "lead" | "mentor" | null;
export type ReviewStage = "leader" | "mentor";
export interface TaskRow {
  id: string;
  projectId: string;
  projectTitle: string;
  milestoneId: string | null;
  title: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string;
  progress: number;
  student: PersonRef;
  groupId: string | null;
  reviewStage: ReviewStage | null;
  createdAt: string;
  approvedAt: string | null;
  /** Past its due date and not handed in. */
  late: boolean;
  /** The student has begun, even when the status shows as overdue. */
  started: boolean;
}
export interface ReviewRow {
  id: string;
  reviewer: string;
  stage: ReviewStage;
  decision: "approved" | "needs_changes" | "comment";
  text: string;
  scores: Record<string, number>;
  version: number | null;
  createdAt: string;
}
export interface VersionRow {
  id: string;
  version: number;
  note: string;
  links: string[];
  submittedAt: string;
}
export interface TaskFull extends TaskRow {
  reviewAs: ReviewAs;
  myRole: ProjectRole | null;
  description: string;
  assignedBy: string;
  group: { taskId: string; student: PersonRef; status: TaskStatus }[];
  comments: { id: string; author: string; authorRole: string; text: string; createdAt: string }[];
  submissions: VersionRow[];
  reviews: ReviewRow[];
}

export type DocumentStatus = "leader_review" | "mentor_review" | "needs_changes" | "approved";
export type DocumentKind = "weekly_report" | "report" | "deliverable" | "other";
export interface DocumentRow {
  id: string;
  projectId: string;
  projectTitle: string;
  student: PersonRef;
  title: string;
  kind: DocumentKind;
  deliverableId: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  status: DocumentStatus;
  version: number;
  submittedAt: string | null;
  createdAt: string;
}
export interface DocumentFull extends DocumentRow {
  reviewAs: ReviewAs;
  myRole: ProjectRole | null;
  deliverableTitle: string | null;
  versions: VersionRow[];
  reviews: ReviewRow[];
}

export interface QueueItem {
  type: "task" | "document";
  id: string;
  title: string;
  stage: ReviewStage;
  version: number;
  student: PersonRef;
  projectTitle: string;
  submittedAt: string;
}

export interface IssueRow {
  id: string;
  projectId: string;
  projectTitle: string;
  taskId: string | null;
  taskTitle: string | null;
  reporter: PersonRef;
  kind: "blocker" | "dependency" | "risk";
  title: string;
  description: string;
  severity: Priority;
  status: "open" | "escalated" | "resolved";
  resolution: string;
  canEscalate: boolean;
  createdAt: string;
  resolvedAt: string | null;
}

export interface ActionItem {
  id: string;
  text: string;
  ownerId: string | null;
  owner: string | null;
  dueDate: string | null;
  done: boolean;
  canTick: boolean;
}
export interface MeetingRow {
  id: string;
  projectId: string;
  projectTitle: string;
  kind: "meeting" | "mentoring";
  title: string;
  startsAt: string;
  location: string;
  minutes: string;
  canEdit: boolean;
  createdBy: PersonRef;
  actionItems: ActionItem[];
}

export interface WeeklyUpdate {
  id: string;
  projectId: string | null;
  weekStart: string;
  student: PersonRef;
  workCompleted: string;
  tasksPending: string;
  challenges: string;
  contributions: string;
  nextWeekPlan: string;
  links: string[];
  hours: number;
  submittedAt: string;
  feedback: { id: string; author: string; authorRole: string; text: string; createdAt: string }[];
}
export interface Week {
  weekStart: string;
  weekEnd: string;
  plan: WeekPlan | null;
  tasks: TaskRow[];
  deliverables: DeliverableRow[];
  updates: WeeklyUpdate[];
  missing: PersonRef[];
}

export type AccountStatus = "pending" | "active" | "deactivated";
export type Workload = "light" | "balanced" | "heavy";
/** Percentages are null when there is nothing to measure yet. */
export interface StudentNumbers {
  tasks: number;
  approvedTasks: number;
  openTasks: number;
  overdueTasks: number;
  workload: Workload;
  completion: number | null;
  onTime: number | null;
  reporting: number | null;
  technical: number | null;
  revisions: number | null;
  hours: number;
}
export interface MentorNumbers {
  projects: number;
  students: number;
  waiting: number;
  reviewed: number;
  assigned: number;
}
export interface PersonRow extends PersonRef {
  email: string;
  status: AccountStatus;
  createdAt: string;
  rollNumber: string;
  department: string;
  year: string;
  skills: string[];
  photoId: string | null;
  headline: string;
  phone: string;
  github: string;
  linkedin: string;
  designation: Designation;
  projects: { id: string; title: string; teamRole: TeamRole; isMentor: boolean; memberRole: string; running: boolean }[];
  mentoring?: MentorNumbers;
  numbers?: StudentNumbers;
}
export interface StudentFull extends PersonRow {
  numbers: StudentNumbers;
  bio: string;
  interests: string[];
  byProject: ({ id: string; title: string; memberRole: string } & StudentNumbers)[];
  trend: TrendPoint[];
  taskList: TaskRow[];
  documents: DocumentRow[];
  weekly: WeeklyUpdate[];
}
export interface AvailableStudent extends PersonRef {
  department: string;
  year: string;
  skills: string[];
  openTasks: number;
  workload: Workload;
  projectIds: string[];
}

export interface TrendPoint {
  week: string;
  due: number;
  approved: number;
}
export interface Overview {
  counts: { students: number; teamLeads: number; studentMentors: number; staffMentors: number; activeProjects: number; projects: number; tasks: number; completedTasks: number; overdueTasks: number; pendingReviews: number; openIssues: number; pendingDeliverables: number };
  attention: { title: string; meta: string; path: string }[];
  queue: QueueItem[];
  deadlines: { type: "task" | "milestone" | "deliverable"; title: string; dueDate: string; projectTitle: string; path: string; late: boolean }[];
  projects: ProjectRow[];
  trend: TrendPoint[];
}
interface Rates {
  completion: number | null;
  onTime: number | null;
  reporting: number | null;
  technical: number | null;
  revisions: number | null;
}
export interface Analytics {
  since: string | null;
  summary: Rates & { progress: number | null; pendingDeliverables: number; milestones: number; milestonesReached: number };
  projects: (ProjectRow & Rates)[];
  students: (PersonRef & { projects: number } & StudentNumbers)[];
  mentors: (PersonRef & { designation: Designation } & MentorNumbers)[];
  trend: TrendPoint[];
}

/** A team lead's weekly report on the whole project. */
export interface ProjectReport {
  id: string;
  projectId: string;
  projectTitle: string;
  weekStart: string;
  author: string;
  completed: string;
  challenges: string;
  nextPlan: string;
  links: string[];
  numbers: ReportNumbers;
  submittedAt: string;
  feedback: string;
  reviewer: string | null;
  reviewedAt: string | null;
  canReview: boolean;
}
export interface ReportNumbers {
  approved: number;
  due: number;
  overdue: number;
  inReview: number;
  updates: number;
  team: number;
  hours: number;
  openIssues: number;
  progress: number;
}

export interface CalendarItem {
  type: "task" | "milestone" | "deliverable" | "meeting" | "event";
  id: string;
  title: string;
  date: string;
  at: string | null;
  projectTitle: string | null;
  path: string;
  done: boolean;
  late: boolean;
}
export type EventCategory = "External competition" | "Hackathon" | "Conference" | "Workshop" | "Project opportunity" | "Microcosm event" | "Meeting or review";
export interface EventRow {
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
  /** The teams it is for. Empty means everyone. */
  projects: { id: string; title: string }[];
  myStatus: RegistrationStatus | null;
  canRespond: boolean;
  canEdit: boolean;
  responses: { id: string; name: string; status: RegistrationStatus; at: string }[];
}
export interface SearchHit {
  type: "project" | "person" | "task" | "document";
  title: string;
  meta: string;
  path: string;
}
export interface AuditPage {
  items: { id: string; actor: string; actorRole: Role; action: string; entity: string; text: string; projectTitle: string | null; at: string }[];
  more: boolean;
}
export interface Portfolio extends PersonRef {
  headline: string;
  bio: string;
  department: string;
  year: string;
  skills: string[];
  github: string;
  linkedin: string;
  photoId: string | null;
  projects: {
    id: string;
    title: string;
    summary: string;
    role: string;
    status: ProjectRow["status"];
    repoUrl: string;
    finalEvaluation: string;
    tasks: { id: string; title: string; approvedAt: string | null }[];
    documents: { id: string; title: string; approvedAt: string | null }[];
    technical: number | null;
  }[];
  achievements: { id: string; title: string; kind: string; description: string; awardedAt: string }[];
}
