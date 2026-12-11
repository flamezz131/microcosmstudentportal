import { Link } from "react-router-dom";
import { PortalPage } from "@/components/portal/PortalPage";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { ProgressBar } from "../components/ProgressBar";
import { Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";

/** /student/projects */
export default function ProjectsPage() {
  const state = useStudentData((api) => api.listProjects());
  return (
    <PortalPage
      title="My projects"
      subtitle="The projects you are part of, with your role and progress."
    >
      <Query state={state} label="Loading projects">
        {(projects) => (
          <Stagger className="grid gap-5 md:grid-cols-2">
            {projects.map((p) => (
              <StaggerItem key={p.id} from="up">
                <Link
                  to={`/student/projects/${p.id}`}
                  className="flex h-full flex-col rounded-card border border-line bg-white p-5 shadow-soft transition hover:-translate-y-1 hover:border-gold/60"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-frost px-2.5 py-1 text-xs font-semibold text-ocean">
                      {p.status}
                    </span>
                    <span className="text-xs text-muted">
                      {p.openTasks} open task{p.openTasks === 1 ? "" : "s"}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold">{p.title}</h2>
                  <p className="mt-1 text-sm text-muted">{p.summary}</p>
                  <p className="mt-3 text-sm">
                    <span className="font-semibold">Your role:</span> {p.myRole}
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold">Mentor:</span>{" "}
                    {p.mentors.join(", ")}
                  </p>
                  <div className="mt-auto pt-4">
                    <div className="mb-1 flex justify-between text-xs text-muted">
                      <span>
                        {p.nextMilestone
                          ? `Next: ${p.nextMilestone}`
                          : "No open milestone"}
                      </span>
                      <span>{p.progress}%</span>
                    </div>
                    <ProgressBar
                      value={p.progress}
                      label={`${p.title} progress`}
                    />
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Query>
    </PortalPage>
  );
}
