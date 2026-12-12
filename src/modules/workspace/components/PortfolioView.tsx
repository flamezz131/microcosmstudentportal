import { Award, CheckCircle2, ExternalLink, FileText } from "lucide-react";
import { Panel } from "@/modules/student/components/Panel";
import { EmptyBlock } from "@/modules/student/components/States";
import { formatDate } from "@/lib/utils";
import type { Portfolio } from "../types";
import { score, textLink } from "./format";
import { Pill, Prose } from "./ui";

/** Approved work only: finished tasks, approved documents and awards, grouped by project. */
export function PortfolioView({ p }: { p: Portfolio }) {
  const projects = p.projects.filter((x) => x.tasks.length + x.documents.length > 0);
  if (projects.length === 0 && p.achievements.length === 0) return <EmptyBlock title="Nothing to show yet" text="Tasks and documents appear here once a mentor approves them." />;
  return (
    <div className="space-y-6">
      {projects.map((x) => (
        <Panel key={x.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{x.title}</h2>
              <p className="text-sm text-muted">{x.role}</p>
            </div>
            <div className="flex items-center gap-2">
              {x.technical !== null && <span className="text-sm font-semibold">Mentor score {score(x.technical)}</span>}
              {x.status === "Completed" && <Pill tone="done">Completed project</Pill>}
            </div>
          </div>
          {x.summary && <p className="mt-3 text-sm">{x.summary}</p>}
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {x.tasks.map((t) => (
              <li key={t.id} className="flex gap-2.5 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden /> {t.title}
              </li>
            ))}
            {x.documents.map((d) => (
              <li key={d.id} className="flex gap-2.5 text-sm">
                <FileText className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden /> {d.title}
              </li>
            ))}
          </ul>
          {x.finalEvaluation && <Prose className="mt-4 rounded-control bg-frost/60 p-3">{x.finalEvaluation}</Prose>}
          {x.repoUrl && (
            <a href={x.repoUrl} target="_blank" rel="noreferrer noopener" className={`${textLink} mt-4 inline-flex items-center gap-1 text-sm`}>
              Repository <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </Panel>
      ))}
      {p.achievements.length > 0 && (
        <Panel title="Achievements">
          <ul className="grid gap-4 sm:grid-cols-2">
            {p.achievements.map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <Award className="mt-0.5 size-5 shrink-0 text-amber" aria-hidden />
                <span>
                  <span className="block font-semibold">{a.title}</span>
                  <span className="block text-muted">{a.description}</span>
                  <span className="text-xs text-muted">
                    {a.kind}, {formatDate(a.awardedAt)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
