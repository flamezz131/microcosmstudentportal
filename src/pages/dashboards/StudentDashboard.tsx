import { DashboardHome } from "@/pages/dashboards/DashboardHome";

export default function StudentDashboard() {
  return (
    <DashboardHome
      config={{
        title: "Student dashboard",
        greeting: "Your projects, responsibilities, milestones and growth, all in one place.",
        focusQuestion: "What should I do next?",
        nextActions: [
          { title: "Submit weekly progress for Dairy CV", meta: "Due Friday · Weekly milestone" },
          { title: "Review mentor feedback on your dataset notes", meta: "1 new comment" },
          { title: "Register for the Environmental Data Workshop", meta: "Event · registration open" },
        ],
        tiles: [
          { label: "Tasks due this week", value: "3", note: "1 due tomorrow" },
          { label: "Active projects", value: "2", note: "Both on track" },
          { label: "Monthly milestones", value: "4 / 6", note: "December plan" },
          { label: "Events joined", value: "2", note: "This semester" },
        ],
        upcoming: ["Task board & submissions", "Monthly plans & milestones", "Profile & achievement timeline", "Personal report", "Event registration", "AI study & project assistant"],
      }}
    />
  );
}
