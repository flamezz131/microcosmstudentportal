import { BannerDashboard } from "@/pages/dashboards/BannerDashboard";
import { DashboardSections } from "../components/DashboardSections";
import { Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";

/** /student/dashboard */
export default function DashboardPage() {
  const state = useStudentData((api) => api.getDashboard());
  return (
    <Query state={state} label="Loading your dashboard">
      {(d) => (
        <BannerDashboard
          config={{
            title: "Student dashboard",
            greeting:
              "Your projects, tasks, milestones and growth, all in one place.",
            focusQuestion: "What should I do next?",
            nextActions: d.nextActions.length
              ? d.nextActions
              : [
                  {
                    title: "You are all caught up",
                    meta: "Check your milestones to plan ahead",
                    to: "/student/milestones",
                  },
                ],
            tiles: [
              {
                label: "Tasks due this week",
                value: String(d.tasksDueThisWeek.length),
                note: d.overdueCount
                  ? `${d.overdueCount} overdue`
                  : "None overdue",
              },
              {
                label: "Active projects",
                value: String(d.activeProjects.length),
                note: "You are mapped to these",
              },
              {
                label: "Milestones reached",
                value: `${d.monthlyMilestones.reached} / ${d.monthlyMilestones.total}`,
                note: "Across your projects",
              },
              {
                label: "Unread notifications",
                value: String(d.unreadNotifications),
                note: d.unreadNotifications
                  ? "Open the bell to read"
                  : "All read",
              },
            ],
            profile: {
              headline: d.profile.headline,
              photoId: d.profile.photoId,
              skills: d.profile.skills,
              projects: d.activeProjects.map((p) => ({
                title: p.title,
                to: `/student/projects/${p.id}`,
                role: p.myRole,
              })),
            },
            progress: [
              {
                label: "Weekly tasks",
                percent: d.weeklyTasks.percent,
                note: `${d.weeklyTasks.done} of ${d.weeklyTasks.total} done`,
              },
              {
                label: "Milestones",
                percent: d.monthlyMilestones.percent,
                note: `${d.monthlyMilestones.reached} of ${d.monthlyMilestones.total} reached`,
              },
              {
                label: d.activeProjects[0]?.title ?? "Project",
                percent: d.activeProjects[0]?.progress ?? 0,
                note: "Your first project",
              },
              {
                label: "Overall progress",
                percent: d.overallProgress,
                note: "All active projects",
              },
            ],
          }}
        >
          <DashboardSections data={d} />
        </BannerDashboard>
      )}
    </Query>
  );
}
