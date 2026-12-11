/**
 * Sample data for the student portal features. Everything here is DEMONSTRATION content:
 * it is replaced by real records once the backend is connected.
 */

export interface Announcement {
  id: string;
  title: string;
  date: string;
  tag: "Event" | "Team" | "Deadline";
}

export const sampleAnnouncements: Announcement[] = [
  {
    id: "n1",
    title: "Weekly updates are due every Friday evening.",
    date: "Today",
    tag: "Deadline",
  },
  {
    id: "n2",
    title: "Registration for the Environmental Data Workshop is open.",
    date: "Yesterday",
    tag: "Event",
  },
  {
    id: "n3",
    title: "New mentors have joined the Data Science and Analytics group.",
    date: "This week",
    tag: "Team",
  },
];

export interface LeaderRow {
  name: string;
  points: number;
  isYou?: boolean;
}

export const sampleLeaders: LeaderRow[] = [
  { name: "Student A", points: 340 },
  { name: "Student B", points: 310 },
  { name: "Demo Student (you)", points: 285, isYou: true },
  { name: "Student C", points: 250 },
  { name: "Student D", points: 205 },
  { name: "Student E", points: 170 },
];

export interface PortalBadge {
  id: string;
  title: string;
  hint: string;
  earned: boolean;
}

export const sampleBadges: PortalBadge[] = [
  {
    id: "b1",
    title: "First step",
    hint: "Send your first weekly update",
    earned: true,
  },
  {
    id: "b2",
    title: "On time",
    hint: "Finish 3 tasks before the due date",
    earned: true,
  },
  { id: "b3", title: "Team player", hint: "Join a project team", earned: true },
  { id: "b4", title: "Data keeper", hint: "Label 200 images", earned: false },
  { id: "b5", title: "Event goer", hint: "Join 3 events", earned: false },
  {
    id: "b6",
    title: "Mentor's pick",
    hint: "Get 5 positive comments",
    earned: false,
  },
];
