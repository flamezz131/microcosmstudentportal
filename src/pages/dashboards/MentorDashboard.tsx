import { DashboardHome } from "@/pages/dashboards/DashboardHome";

export default function MentorDashboard() {
  return (
    <DashboardHome
      config={{
        title: "Mentor dashboard",
        greeting:
          "Guide your students, review their work and keep projects moving.",
        focusQuestion: "What needs my review?",
        nextActions: [
          {
            title: "3 submissions awaiting review",
            meta: "Sustainability Dashboard · Dairy CV",
          },
          {
            title: "1 milestone overdue",
            meta: "Community Livelihood Lab · needs follow-up",
          },
          {
            title: "Plan January milestones with student leads",
            meta: "Monthly planning",
          },
        ],
        tiles: [
          {
            label: "Assigned students",
            value: "12",
            note: "Across 3 projects",
          },
          { label: "Awaiting review", value: "3", note: "Oldest: 2 days" },
          { label: "At-risk milestones", value: "1", note: "Overdue" },
          {
            label: "Weekly completion",
            value: "84%",
            note: "Sample indicator",
          },
        ],
        upcoming: [
          "Cohort overview",
          "Review & approval queue",
          "Task assignment",
          "Monthly planning with leads",
          "Event participation approvals",
          "AI cohort insights (you decide)",
        ],
      }}
    />
  );
}
