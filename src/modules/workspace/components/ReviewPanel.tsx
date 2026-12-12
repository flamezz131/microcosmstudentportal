import { useState } from "react";
import { useMe } from "@/portals/me";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/input";
import { Panel } from "@/modules/student/components/Panel";
import { save } from "../api";
import type { ReviewAs, ReviewStage } from "../types";
import { FormError } from "./FormDialog";
import { useAction } from "./useAction";

const criteria = [
  ["Technical quality", "Is the work correct and well built?"],
  ["Completeness", "Does it cover everything asked for?"],
  ["Documentation", "Can someone else follow it?"],
  ["Problem solving", "How well were difficulties handled?"],
] as const;

/** The review form. The team lead checks the work; a mentor scores it and gives the final approval. */
export function ReviewPanel({ path, stage, reviewAs }: { path: string; stage: ReviewStage | null; reviewAs: ReviewAs }) {
  const { busy, error, run } = useAction();
  const [comment, setComment] = useState("");
  const [scores, setScores] = useState<Record<string, number>>({});
  const admin = useMe().role === "admin";
  if (reviewAs === null) {
    return (
      <Panel title="Review">
        <p className="text-sm text-muted">{stage ? `This is waiting for the ${stage === "leader" ? "team lead" : "mentor"}.` : "Nothing is waiting for review here."}</p>
      </Panel>
    );
  }
  const mentor = reviewAs === "mentor";
  const scored = criteria.filter(([c]) => scores[c]).length;
  // An admin may approve without scores, but not with half of them.
  const complete = !mentor || scored === criteria.length || (admin && scored === 0);
  const decide = (decision: "approved" | "needs_changes") =>
    void run(
      () => save("POST", path, { decision, text: comment, scores: decision === "approved" ? scores : {} }),
      decision === "needs_changes" ? "Sent back for changes" : mentor ? "Approved" : "Sent to the mentor",
    );

  return (
    <Panel title={mentor ? "Technical evaluation" : "Team lead check"}>
      <div className="space-y-5">
        {mentor &&
          criteria.map(([name, hint]) => (
            <fieldset key={name}>
              <legend className="text-sm font-medium">{name}</legend>
              <p className="text-xs text-muted">{hint}</p>
              <div className="mt-1.5 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label
                    key={n}
                    className="relative grid size-10 cursor-pointer place-items-center rounded-control border border-line text-sm font-semibold has-checked:border-ocean-dark has-checked:bg-ocean-dark has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-aqua"
                  >
                    <input type="radio" name={name} className="sr-only" aria-label={`${n} of 5`} checked={scores[name] === n} onChange={() => setScores((s) => ({ ...s, [name]: n }))} />
                    {n}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        <Field id="review-text" label="Feedback" hint="Needed when you ask for changes">
          <Textarea id="review-text" className="min-h-24" value={comment} maxLength={4000} onChange={(e) => setComment(e.target.value)} />
        </Field>
        <FormError error={error} />
        <div className="flex flex-wrap gap-3">
          <Button disabled={busy || !complete} onClick={() => decide("approved")}>
            {mentor ? "Approve" : "Verify and send on"}
          </Button>
          <Button variant="secondary" disabled={busy || comment.trim().length < 5} onClick={() => decide("needs_changes")}>
            Request changes
          </Button>
        </div>
        {!complete && <p className="text-xs text-muted">Score every criterion to approve.</p>}
        {admin && <p className="text-xs text-muted">As an admin you can approve at any stage. Scores are optional.</p>}
      </div>
    </Panel>
  );
}
