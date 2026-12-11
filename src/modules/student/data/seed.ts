import { daysFromToday, hoursAgo, weekStart } from "../services/dates";
import type {
  ActivityItem,
  PortalNotification,
  Priority,
  StudentAchievement,
  StudentEvent,
  StudentProfileData,
  TaskComment,
  TaskReview,
  TaskStatus,
  TaskSubmission,
  WeeklyProgress,
} from "../types";

/**
 * Sample records for the practice service. Everything here is DEMONSTRATION data.
 * Dates are relative to today so the screens always look alive.
 */

export interface ProjectRecord {
  id: string;
  title: string;
  summary: string;
  description: string;
  status: "Active" | "Planning" | "Completed";
  myRole: string;
  mentors: string[];
  featured: boolean;
  objectives: string[];
  team: { name: string; role: string }[];
  startDate: string;
}

export interface MilestoneRecord {
  id: string;
  projectId: string;
  title: string;
  dueDate: string;
}

export interface TaskRecord {
  id: string;
  projectId: string;
  milestoneId: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string;
  progress: number;
  assignedBy: string;
  createdAt: string;
  approvedAt: string | null;
  comments: TaskComment[];
  submissions: TaskSubmission[];
  reviews: TaskReview[];
}

export interface Database {
  profile: StudentProfileData;
  projects: ProjectRecord[];
  milestones: MilestoneRecord[];
  tasks: TaskRecord[];
  weekly: WeeklyProgress[];
  events: StudentEvent[];
  notifications: PortalNotification[];
  achievements: StudentAchievement[];
  activity: ActivityItem[];
}

export function createSeed(studentName = "Demo Student"): Database {
  const profile: StudentProfileData = {
    id: "stu-001",
    name: studentName,
    email: "demo.student@example.edu",
    rollNumber: "25BCS000",
    department: "Computer Science and Engineering",
    year: "2nd year",
    headline: "Student · Tech and Research Team",
    bio: "Learning to collect, clean and explain real-world data. Interested in computer vision for farms and wildlife.",
    skills: [
      "Data analysis",
      "Python",
      "Computer vision",
      "Field surveys",
      "Report writing",
    ],
    interests: ["Sustainability", "Computer vision", "Open data"],
    github: "https://github.com/demo-student",
    linkedin: "https://www.linkedin.com/in/demo-student",
    phone: "",
  };

  const projects: ProjectRecord[] = [
    {
      id: "sustainability-intelligence-dashboard",
      title: "Sustainability Intelligence Dashboard",
      summary: "One dashboard for campus energy, water and waste data.",
      description:
        "A central dashboard that brings campus sustainability numbers into a single, easy view for students, staff and visitors.",
      status: "Active",
      myRole: "Dashboard testing and data checks",
      mentors: ["Mentor 2"],
      featured: true,
      objectives: [
        "Show energy, water and waste data in one place",
        "Make every chart easy to read and honest about its source",
        "Test each release with real students before launch",
      ],
      team: [
        { name: "Mentor 2", role: "Mentor" },
        { name: studentName, role: "Tester" },
        { name: "Student B", role: "Developer" },
      ],
      startDate: daysFromToday(-60),
    },
    {
      id: "elephant-mitigation",
      title: "Elephant Mitigation and Conflict Prediction",
      summary: "Computer vision to spot elephants early and reduce conflict.",
      description:
        "Research on detecting elephants in camera-trap images so field teams can be warned early, protecting both people and elephants.",
      status: "Active",
      myRole: "Image annotation",
      mentors: ["Mentor 1"],
      featured: true,
      objectives: [
        "Build a clean, labelled set of camera-trap images",
        "Train a first detector and measure it honestly",
        "Share results with field partners",
      ],
      team: [
        { name: "Mentor 1", role: "Mentor" },
        { name: studentName, role: "Annotator" },
        { name: "Student C", role: "Model training" },
      ],
      startDate: daysFromToday(-45),
    },
    {
      id: "dairycv",
      title: "DairyCV",
      summary: "Computer vision that helps dairy farmers watch their herd.",
      description:
        "A computer vision tool that recognises individual cattle and flags changes early, so farmers can act sooner.",
      status: "Active",
      myRole: "Data collection and labelling",
      mentors: ["Mentor 1"],
      featured: true,
      objectives: [
        "Collect a labelled cattle image set from partner farms",
        "Review label quality every week",
        "Hand a clean dataset to the model team",
      ],
      team: [
        { name: "Mentor 1", role: "Mentor" },
        { name: studentName, role: "Data labelling" },
        { name: "Student A", role: "Model training" },
      ],
      startDate: daysFromToday(-50),
    },
    {
      id: "humanoid-ai-farmer-assistant",
      title: "Humanoid AI Assistant for Farmers",
      summary:
        "A talking assistant that answers farm questions in local language.",
      description:
        "An early-stage project to design a humanoid assistant that gives farmers simple advice by voice.",
      status: "Planning",
      myRole: "Observer (not assigned yet)",
      mentors: ["AVP"],
      featured: true,
      objectives: [
        "Gather what farmers really need",
        "Draft the first set of questions and answers",
      ],
      team: [{ name: "AVP", role: "Lead" }],
      startDate: daysFromToday(10),
    },
  ];

  const milestones: MilestoneRecord[] = [
    {
      id: "m-dash-1",
      projectId: "sustainability-intelligence-dashboard",
      title: "Energy chart ready for testing",
      dueDate: daysFromToday(10),
    },
    {
      id: "m-dash-2",
      projectId: "sustainability-intelligence-dashboard",
      title: "Dashboard user test",
      dueDate: daysFromToday(30),
    },
    {
      id: "m-ele-1",
      projectId: "elephant-mitigation",
      title: "Annotation guide agreed",
      dueDate: daysFromToday(-5),
    },
    {
      id: "m-ele-2",
      projectId: "elephant-mitigation",
      title: "Pilot annotation batch",
      dueDate: daysFromToday(14),
    },
    {
      id: "m-dairy-1",
      projectId: "dairycv",
      title: "First 500 images labelled",
      dueDate: daysFromToday(6),
    },
    {
      id: "m-dairy-2",
      projectId: "dairycv",
      title: "Baseline model review",
      dueDate: daysFromToday(25),
    },
    {
      id: "m-hum-1",
      projectId: "humanoid-ai-farmer-assistant",
      title: "Requirements gathering",
      dueDate: daysFromToday(20),
    },
  ];

  const base = (
    n: Partial<TaskRecord> & Pick<TaskRecord, "id" | "projectId" | "title">,
  ): TaskRecord => ({
    milestoneId: null,
    description: "",
    status: "assigned",
    priority: "medium",
    dueDate: daysFromToday(7),
    progress: 0,
    assignedBy: "Mentor 1",
    createdAt: hoursAgo(24 * 14),
    approvedAt: null,
    comments: [],
    submissions: [],
    reviews: [],
    ...n,
  });

  const tasks: TaskRecord[] = [
    base({
      id: "t-01",
      projectId: "dairycv",
      milestoneId: "m-dairy-1",
      title: "Label 50 new cattle images",
      description:
        "Use the labelling checklist. Mark each cow's face and body. Save the labels in the shared folder.",
      status: "in_progress",
      priority: "high",
      dueDate: daysFromToday(2),
      progress: 40,
      comments: [
        {
          id: "c-01",
          author: "Mentor 1",
          authorRole: "mentor",
          text: "Start with farm A images, they are the clearest.",
          createdAt: hoursAgo(50),
        },
      ],
    }),
    base({
      id: "t-02",
      projectId: "dairycv",
      milestoneId: "m-dairy-1",
      title: "Write the image labelling checklist",
      description:
        "A one-page checklist so everyone labels images the same way.",
      status: "approved",
      dueDate: daysFromToday(-4),
      progress: 100,
      approvedAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
      submissions: [
        {
          id: "s-02",
          taskId: "t-02",
          version: 1,
          note: "Checklist added to the shared folder.",
          evidenceLinks: ["https://example.com/checklist"],
          submittedAt: hoursAgo(24 * 6),
        },
      ],
      reviews: [
        {
          id: "r-02",
          taskId: "t-02",
          mentor: "Mentor 1",
          decision: "approved",
          text: "Clear and short. Approved.",
          createdAt: hoursAgo(24 * 4),
        },
      ],
    }),
    base({
      id: "t-03",
      projectId: "dairycv",
      milestoneId: "m-dairy-1",
      title: "Check labels from farm B",
      description:
        "Open 30 random images from farm B and check that the labels are right.",
      dueDate: daysFromToday(4),
    }),
    base({
      id: "t-04",
      projectId: "sustainability-intelligence-dashboard",
      milestoneId: "m-dash-1",
      title: "Test the energy chart with sample data",
      description:
        "Try the chart with normal, empty and very large numbers. Note anything that looks wrong.",
      status: "needs_changes",
      priority: "high",
      dueDate: daysFromToday(1),
      progress: 70,
      assignedBy: "Mentor 2",
      submissions: [
        {
          id: "s-04",
          taskId: "t-04",
          version: 1,
          note: "Tested with 3 data sets. Two bugs found.",
          evidenceLinks: [],
          submittedAt: hoursAgo(30),
        },
      ],
      reviews: [
        {
          id: "r-04",
          taskId: "t-04",
          mentor: "Mentor 2",
          decision: "needs_changes",
          text: "Please add a screenshot for each bug and the steps to repeat it.",
          createdAt: hoursAgo(20),
        },
      ],
    }),
    base({
      id: "t-05",
      projectId: "sustainability-intelligence-dashboard",
      milestoneId: "m-dash-1",
      title: "Write the bug list with screenshots",
      description: "List every bug found this week with a screenshot.",
      status: "submitted",
      dueDate: daysFromToday(-1),
      progress: 100,
      assignedBy: "Mentor 2",
      submissions: [
        {
          id: "s-05",
          taskId: "t-05",
          version: 1,
          note: "Bug list with 5 screenshots.",
          evidenceLinks: ["https://example.com/bug-list"],
          submittedAt: hoursAgo(10),
        },
      ],
    }),
    base({
      id: "t-06",
      projectId: "sustainability-intelligence-dashboard",
      milestoneId: "m-dash-2",
      title: "Prepare user test questions",
      description:
        "Write 8 short questions to ask students during the dashboard user test.",
      dueDate: daysFromToday(12),
      assignedBy: "Mentor 2",
      priority: "low",
    }),
    base({
      id: "t-07",
      projectId: "elephant-mitigation",
      milestoneId: "m-ele-1",
      title: "Read the annotation guide",
      description: "Read the guide and note any question for your mentor.",
      status: "approved",
      dueDate: daysFromToday(-8),
      progress: 100,
      approvedAt: new Date(Date.now() - 8 * 86_400_000).toISOString(),
      submissions: [
        {
          id: "s-07",
          taskId: "t-07",
          version: 1,
          note: "Read it. Two questions sent by message.",
          evidenceLinks: [],
          submittedAt: hoursAgo(24 * 9),
        },
      ],
      reviews: [
        {
          id: "r-07",
          taskId: "t-07",
          mentor: "Mentor 1",
          decision: "approved",
          text: "Good questions. Approved.",
          createdAt: hoursAgo(24 * 8),
        },
      ],
    }),
    base({
      id: "t-08",
      projectId: "elephant-mitigation",
      milestoneId: "m-ele-2",
      title: "Annotate 30 camera-trap images",
      description: "Draw boxes around every elephant in the first batch.",
      status: "blocked",
      priority: "high",
      dueDate: daysFromToday(5),
      progress: 20,
      comments: [
        {
          id: "c-08",
          author: studentName,
          authorRole: "student",
          text: "Blocked: I cannot open the shared image folder yet.",
          createdAt: hoursAgo(26),
        },
      ],
    }),
    base({
      id: "t-09",
      projectId: "elephant-mitigation",
      milestoneId: "m-ele-2",
      title: "Report unclear images to the mentor",
      description:
        "Send a list of images where you are not sure if an elephant is visible.",
      dueDate: daysFromToday(-2),
      priority: "low",
    }),
    base({
      id: "t-10",
      projectId: "dairycv",
      milestoneId: "m-dairy-2",
      title: "Read the baseline model notes",
      description: "Read the notes from the model team before the review.",
      dueDate: daysFromToday(20),
      priority: "low",
    }),
  ];

  const weekAgo = (n: number) => weekStart(daysFromToday(-7 * n));
  const weekly: WeeklyProgress[] = [
    {
      id: "w-4",
      weekStart: weekAgo(1),
      workCompleted:
        "Cleaned the cattle image folders and removed blurry photos.",
      tasksPending: "Label 50 new cattle images.",
      challenges: "Some photos were too dark to label.",
      skillsLearned: "Image labelling, folder organisation",
      projectContributions: "DairyCV: cleaned 120 images.",
      nextWeekPlan: "Start labelling the clean images.",
      evidenceLinks: ["https://example.com/cleaned-folder"],
      hours: 6,
      submittedAt: hoursAgo(24 * 7 + 5),
    },
    {
      id: "w-3",
      weekStart: weekAgo(2),
      workCompleted:
        "Checked the energy chart with sample numbers and noted two bugs.",
      tasksPending: "Write the bug list.",
      challenges: "The sample data was missing some months.",
      skillsLearned: "Bug reporting, spreadsheet checks",
      projectContributions: "Dashboard: tested the energy chart.",
      nextWeekPlan: "Retest after the fix.",
      evidenceLinks: [],
      hours: 4,
      submittedAt: hoursAgo(24 * 14 + 5),
    },
    {
      id: "w-2",
      weekStart: weekAgo(3),
      workCompleted: "Read the annotation guide and asked two questions.",
      tasksPending: "Annotate the first batch.",
      challenges: "The guide uses words I did not know.",
      skillsLearned: "Reading research guides",
      projectContributions: "Elephant project: onboarding.",
      nextWeekPlan: "Get access to the image folder.",
      evidenceLinks: [],
      hours: 3,
      submittedAt: hoursAgo(24 * 21 + 5),
    },
    {
      id: "w-1",
      weekStart: weekAgo(4),
      workCompleted:
        "Set up the shared folder and read the DairyCV project plan.",
      tasksPending: "Start cleaning the images.",
      challenges: "None this week.",
      skillsLearned: "Team tools",
      projectContributions: "DairyCV: setup.",
      nextWeekPlan: "Start cleaning the images.",
      evidenceLinks: [],
      hours: 3,
      submittedAt: hoursAgo(24 * 28 + 5),
    },
  ];

  const ev = (
    e: Partial<StudentEvent> &
      Pick<StudentEvent, "id" | "title" | "category" | "startDate">,
  ): StudentEvent => ({
    description: "",
    endDate: null,
    mode: "On campus",
    location: "Venue to be confirmed",
    organizer: "Kumaraguru Microcosm",
    eligibility: "All students",
    registrationDeadline: null,
    link: null,
    myStatus: null,
    evidenceLinks: [],
    ...e,
  });

  const events: StudentEvent[] = [
    ev({
      id: "ev-data-workshop",
      title: "Environmental Data Workshop",
      category: "Workshop",
      startDate: daysFromToday(9),
      description:
        "A hands-on session on collecting, cleaning and honestly showing environmental data.",
      location: "Seminar hall, Kumaraguru campus",
      registrationDeadline: daysFromToday(6),
      eligibility: "All students, no experience needed",
    }),
    ev({
      id: "ev-hackathon",
      title: "Sustainability Intelligence Hackathon",
      category: "Hackathon",
      startDate: daysFromToday(30),
      endDate: daysFromToday(31),
      description:
        "24 hours to build data-driven ideas for campus energy, water and waste.",
      location: "Kumaraguru Institutions campus",
      registrationDeadline: daysFromToday(20),
      eligibility: "Teams of 2 to 4",
    }),
    ev({
      id: "ev-forum",
      title: "Research and Impact Forum",
      category: "Conference",
      startDate: daysFromToday(45),
      description:
        "Student teams present research results and project milestones to mentors and partners.",
      mode: "Hybrid",
      registrationDeadline: daysFromToday(35),
      eligibility: "Tech and Research Team members",
    }),
    ev({
      id: "ev-climate",
      title: "Climate Tech Innovation Challenge",
      category: "External competition",
      startDate: daysFromToday(60),
      description:
        "Pitch a practical climate-tech idea. Shortlisted teams get mentoring before the finals.",
      mode: "Online",
      location: "Online, with finals on campus",
      organizer: "External partner",
      registrationDeadline: daysFromToday(40),
      eligibility: "Teams of up to 5",
      link: "https://example.com/climate-challenge",
    }),
    ev({
      id: "ev-dairy-review",
      title: "DairyCV Weekly Review",
      category: "Meeting or review",
      startDate: daysFromToday(3),
      description: "Weekly check-in with Mentor 1 on labelling progress.",
      mode: "Online",
      location: "Team video call",
      organizer: "Mentor 1",
      eligibility: "DairyCV team",
      myStatus: "registered",
    }),
    ev({
      id: "ev-field-opportunity",
      title: "Farm Visit: Image Collection Day",
      category: "Project opportunity",
      startDate: daysFromToday(14),
      description:
        "Join the DairyCV team on a partner farm to collect new cattle images.",
      location: "Partner farm near Coimbatore",
      registrationDeadline: daysFromToday(10),
      eligibility: "DairyCV team members",
      myStatus: "interested",
    }),
    ev({
      id: "ev-orientation",
      title: "Tech and Research Team Orientation",
      category: "Microcosm event",
      startDate: daysFromToday(-40),
      description: "Welcome session for new team members.",
      location: "CV Raman Hall",
      myStatus: "attended",
    }),
    ev({
      id: "ev-past-workshop",
      title: "Intro to Python for Data",
      category: "Workshop",
      startDate: daysFromToday(-20),
      description: "A beginner workshop on Python for cleaning data.",
      location: "Computer lab 2",
      myStatus: "evidence_submitted",
      evidenceLinks: ["https://example.com/certificate"],
    }),
  ];

  const notifications: PortalNotification[] = [
    {
      id: "n-01",
      type: "changes_requested",
      title: "Changes requested on a task",
      body: "Mentor 2 asked for changes on “Test the energy chart with sample data”.",
      link: "/student/tasks/t-04",
      read: false,
      createdAt: hoursAgo(20),
    },
    {
      id: "n-02",
      type: "task_due_soon",
      title: "Task due soon",
      body: "“Label 50 new cattle images” is due in 2 days.",
      link: "/student/tasks/t-01",
      read: false,
      createdAt: hoursAgo(8),
    },
    {
      id: "n-03",
      type: "task_overdue",
      title: "Task overdue",
      body: "“Report unclear images to the mentor” is 2 days late.",
      link: "/student/tasks/t-09",
      read: false,
      createdAt: hoursAgo(5),
    },
    {
      id: "n-04",
      type: "event_deadline",
      title: "Registration closes soon",
      body: "Registration for the Environmental Data Workshop closes in 6 days.",
      link: "/student/events/ev-data-workshop",
      read: false,
      createdAt: hoursAgo(30),
    },
    {
      id: "n-05",
      type: "task_approved",
      title: "Task approved",
      body: "Mentor 1 approved “Write the image labelling checklist”.",
      link: "/student/tasks/t-02",
      read: true,
      createdAt: hoursAgo(24 * 4),
    },
    {
      id: "n-06",
      type: "milestone_due",
      title: "Milestone coming up",
      body: "“First 500 images labelled” is due in 6 days.",
      link: "/student/milestones",
      read: true,
      createdAt: hoursAgo(24 * 2),
    },
    {
      id: "n-07",
      type: "achievement_earned",
      title: "New badge",
      body: "You earned the “First step” badge.",
      link: "/student/achievements",
      read: true,
      createdAt: hoursAgo(24 * 6),
    },
    {
      id: "n-08",
      type: "project_update",
      title: "Project update",
      body: "The Humanoid AI Assistant project has opened for observers.",
      link: "/student/projects/humanoid-ai-farmer-assistant",
      read: true,
      createdAt: hoursAgo(24 * 9),
    },
  ];

  const achievements: StudentAchievement[] = [
    {
      id: "a-01",
      title: "Intro to Python for Data",
      kind: "Certificate",
      awardedAt: daysFromToday(-20),
      description: "Finished the beginner Python workshop.",
      projectTitle: null,
    },
    {
      id: "a-02",
      title: "First step",
      kind: "Badge",
      awardedAt: daysFromToday(-27),
      description: "Sent your first weekly progress update.",
      projectTitle: null,
    },
    {
      id: "a-03",
      title: "Clear checklist",
      kind: "Contribution",
      awardedAt: daysFromToday(-4),
      description:
        "Wrote the image labelling checklist now used by the DairyCV team.",
      projectTitle: "DairyCV",
    },
    {
      id: "a-04",
      title: "Welcome to Microcosm",
      kind: "Award",
      awardedAt: daysFromToday(-40),
      description: "Joined the Tech and Research Team.",
      projectTitle: null,
    },
  ];

  const activity: ActivityItem[] = [
    {
      id: "ac-1",
      text: "Submitted “Write the bug list with screenshots”",
      at: hoursAgo(10),
      kind: "task",
    },
    {
      id: "ac-2",
      text: "Mentor 2 asked for changes on the energy chart test",
      at: hoursAgo(20),
      kind: "feedback",
    },
    {
      id: "ac-3",
      text: "Sent the weekly progress update",
      at: hoursAgo(24 * 7 + 5),
      kind: "progress",
    },
    {
      id: "ac-4",
      text: "Mentor 1 approved the labelling checklist",
      at: hoursAgo(24 * 4),
      kind: "task",
    },
    {
      id: "ac-5",
      text: "Earned the “First step” badge",
      at: hoursAgo(24 * 27),
      kind: "achievement",
    },
  ];

  return {
    profile,
    projects,
    milestones,
    tasks,
    weekly,
    events,
    notifications,
    achievements,
    activity,
  };
}
