import { DashboardHome } from "@/pages/dashboards/DashboardHome";

export default function AdminDashboard() {
  return (
    <DashboardHome
      config={{
        title: "Administrator dashboard",
        greeting:
          "Organization-wide view of people, programs, permissions and operations.",
        focusQuestion: "What needs organizational attention?",
        nextActions: [
          {
            title: "2 permission requests pending approval",
            meta: "Second-approver required",
          },
          {
            title: "Publish the hackathon event listing",
            meta: "Draft · events",
          },
          {
            title: "Review monthly organization report",
            meta: "Reports & audit",
          },
        ],
        tiles: [
          { label: "People", value: "58", note: "Students, mentors, staff" },
          { label: "Projects", value: "15+", note: "Across all programs" },
          { label: "Pending approvals", value: "2", note: "Permissions" },
          { label: "Upcoming events", value: "4", note: "Next 90 days" },
        ],
        upcoming: [
          "User & role management",
          "Organizational hierarchy",
          "Scoped permissions",
          "Events management",
          "Organization reports",
          "Audit log review",
        ],
      }}
    />
  );
}
