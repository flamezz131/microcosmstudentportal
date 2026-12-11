import { useParams } from "react-router-dom";
import { PortalPage } from "@/components/portal/PortalPage";
import { formatDate } from "@/lib/utils";
import { BackLink } from "../components/BackLink";
import { Panel } from "../components/Panel";
import { ProgressBar } from "../components/ProgressBar";
import { Query } from "../components/States";
import { TaskCard } from "../components/TaskCard";
import { useStudentData } from "../hooks/useStudentData";

/** /student/projects/:projectId */
export default function ProjectDetailsPage() {
  const { projectId = "" } = useParams();
  const state = useStudentData((api) => api.getProject(projectId), [projectId]);
  return (
    <>
      <BackLink to="/student/projects">All projects</BackLink>
      <Query state={state} label="Loading project">
        {(p) => (
          <PortalPage title={p.title} subtitle={p.summary}>
            <div className="grid gap-6 lg:grid-cols-3">
              <Panel title="About this project" className="lg:col-span-2">
                <p className="text-sm leading-relaxed">{p.description}</p>
                <h3 className="mt-5 text-sm font-bold">Goals</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {p.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </Panel>
              <Panel title="Your place">
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                      Your role
                    </dt>
                    <dd>{p.myRole}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                      Status
                    </dt>
                    <dd>{p.status}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                      Started
                    </dt>
                    <dd>{formatDate(p.startDate)}</dd>
                  </div>
                </dl>
                <p className="mt-4 mb-1 text-xs text-muted">
                  Your progress here: {p.progress}%
                </p>
                <ProgressBar value={p.progress} label="Project progress" />
                <h3 className="mt-5 text-sm font-bold">Team</h3>
                <ul className="mt-2 space-y-1 text-sm">
                  {p.team.map((m) => (
                    <li key={m.name}>
                      {m.name} <span className="text-muted">· {m.role}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
            <Panel title="Milestones" className="mt-6">
              {p.milestones.length === 0 ? (
                <p className="text-sm text-muted">No milestones yet.</p>
              ) : (
                <ul className="space-y-4">
                  {p.milestones.map((m) => (
                    <li key={m.id}>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-semibold">
                          {m.title}
                          {m.reached && (
                            <span className="ml-2 rounded-full bg-ocean px-2 py-0.5 text-xs font-semibold text-white">
                              Reached
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-muted">
                          Due {formatDate(m.dueDate)} · {m.taskIds.length} task
                          {m.taskIds.length === 1 ? "" : "s"}
                        </span>
                      </div>
                      <ProgressBar
                        value={m.progress}
                        label={`${m.title} progress`}
                        className="mt-2"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <h2 className="mt-8 mb-4 text-lg font-bold">Your tasks here</h2>
            {p.tasks.length === 0 ? (
              <p className="text-sm text-muted">
                No tasks in this project yet.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {p.tasks.map((t) => (
                  <TaskCard key={t.id} task={t} showProject={false} />
                ))}
              </div>
            )}
          </PortalPage>
        )}
      </Query>
    </>
  );
}
