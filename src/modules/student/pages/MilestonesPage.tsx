import { CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router-dom";
import { PortalPage } from "@/components/portal/PortalPage";
import { formatDate } from "@/lib/utils";
import { Panel } from "../components/Panel";
import { ProgressBar } from "../components/ProgressBar";
import { Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";
import { dueLabel } from "../services/dates";

/** /student/milestones */
export default function MilestonesPage() {
  const state = useStudentData(async (api) => ({
    milestones: await api.listMilestones(),
    projects: await api.listProjects(),
  }));
  return (
    <PortalPage
      title="Milestones"
      subtitle="The big steps in each project. A milestone is reached when all its tasks are approved."
    >
      <Query state={state} label="Loading milestones">
        {({ milestones, projects }) => {
          const reached = milestones.filter((m) => m.reached).length;
          return (
            <>
              <p className="mb-6 text-sm text-muted">
                {reached} of {milestones.length} milestones reached.
              </p>
              <div className="space-y-6">
                {projects.map((p) => {
                  const own = milestones.filter((m) => m.projectId === p.id);
                  if (own.length === 0) return null;
                  return (
                    <Panel
                      key={p.id}
                      title={p.title}
                      action={
                        <Link
                          to={`/student/projects/${p.id}`}
                          className="text-sm font-medium text-ocean hover:underline"
                        >
                          Open project
                        </Link>
                      }
                    >
                      <ol className="space-y-5">
                        {own.map((m) => (
                          <li key={m.id} className="flex gap-3">
                            {m.reached ? (
                              <CheckCircle2
                                className="mt-0.5 size-5 shrink-0 text-ocean"
                                aria-label="Reached"
                              />
                            ) : (
                              <Circle
                                className="mt-0.5 size-5 shrink-0 text-muted"
                                aria-label="Not reached yet"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold">{m.title}</p>
                              <p className="text-xs text-muted">
                                Due {formatDate(m.dueDate)}
                                {!m.reached &&
                                  ` · ${dueLabel(m.dueDate)}`} ·{" "}
                                {m.taskIds.length} task
                                {m.taskIds.length === 1 ? "" : "s"}
                              </p>
                              <ProgressBar
                                value={m.progress}
                                label={`${m.title} progress`}
                                className="mt-2"
                              />
                            </div>
                          </li>
                        ))}
                      </ol>
                    </Panel>
                  );
                })}
              </div>
            </>
          );
        }}
      </Query>
    </PortalPage>
  );
}
