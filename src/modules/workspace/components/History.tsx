import { EvidenceLinks } from "@/modules/student/components/EvidenceLinks";
import { timeAgo } from "@/modules/student/services/dates";
import type { ReviewRow, VersionRow } from "../types";
import { Scores } from "./Scores";
import { Pill, Prose } from "./ui";

const decisionLabel = (r: ReviewRow) => (r.decision === "needs_changes" ? "Changes requested" : r.decision === "comment" ? "Comment" : r.stage === "leader" ? "Verified by the team lead" : "Approved by the mentor");

function When({ at }: { at: string }) {
  return (
    <time dateTime={at} title={new Date(at).toLocaleString("en-IN")} className="text-xs text-muted">
      {timeAgo(at)}
    </time>
  );
}

/** Every version and every review in one list, newest first. Nothing is ever overwritten. */
export function History({ versions, reviews }: { versions: VersionRow[]; reviews: ReviewRow[] }) {
  const items = [
    ...versions.map((v) => ({
      id: v.id,
      at: v.submittedAt,
      node: (
        <li key={v.id} className="rounded-control border border-line p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Version {v.version}</p>
            <When at={v.submittedAt} />
          </div>
          {v.note && <Prose className="mt-2">{v.note}</Prose>}
          {v.links.length > 0 && <EvidenceLinks links={v.links} className="mt-2 space-y-0.5 text-sm" />}
        </li>
      ),
    })),
    ...reviews.map((r) => ({
      id: r.id,
      at: r.createdAt,
      node: (
        <li key={r.id} className="rounded-control bg-frost/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">{r.reviewer}</p>
            <div className="flex items-center gap-3">
              <Pill tone={r.decision === "needs_changes" ? "warn" : r.stage === "mentor" ? "done" : "info"}>{decisionLabel(r)}</Pill>
              <When at={r.createdAt} />
            </div>
          </div>
          {r.text && <Prose className="mt-2">{r.text}</Prose>}
          <Scores scores={r.scores} />
        </li>
      ),
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  if (items.length === 0) return <p className="text-sm text-muted">Nothing has been submitted yet.</p>;
  return <ol className="space-y-4">{items.map((i) => i.node)}</ol>;
}
