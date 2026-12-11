import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/input";
import { studentApi } from "../services";
import { checkUpload, UPLOAD_ACCEPT } from "../services/rules";
import { errorMessage } from "./forms";
import type { Evidence } from "./useEvidence";

const kb = (n: number) =>
  n >= 1024 * 1024
    ? `${(n / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(n / 1024))} KB`;

/** Proof section: paste web links, and/or attach files (PDF, image, Word, Excel, PowerPoint, text, CSV; up to 5 MB). */
export function EvidenceInput({
  id,
  label,
  hint,
  evidence,
  minHeight = "min-h-20",
}: {
  id: string;
  label: string;
  hint: string;
  evidence: Evidence;
  minHeight?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const pick = async (list: FileList | null) => {
    const chosen = list ? Array.from(list) : [];
    if (input.current) input.current.value = "";
    if (chosen.length === 0) return;
    setProblem(null);
    setBusy(true);
    try {
      for (const file of chosen) {
        const bad = checkUpload(file.name, file.size);
        if (bad) {
          setProblem(`${file.name}: ${bad}`);
          continue;
        }
        try {
          evidence.addFile(await studentApi.uploadFile(file));
        } catch (err) {
          setProblem(`${file.name}: ${errorMessage(err)}`);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <Field id={id} label={label} hint={hint}>
        <Textarea
          id={id}
          className={minHeight}
          value={evidence.text}
          onChange={(e) => evidence.setText(e.target.value)}
          placeholder="https://…"
        />
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? "Uploading…" : "Attach a file"}
        </Button>
        <span className="text-xs text-muted">
          PDF, image, Word, Excel, PowerPoint, text or CSV. Up to 5 MB each.
        </span>
        <input
          ref={input}
          type="file"
          multiple
          accept={UPLOAD_ACCEPT}
          className="sr-only"
          aria-label={`${label}: attach files`}
          onChange={(e) => void pick(e.target.files)}
        />
      </div>
      {problem && (
        <p role="alert" className="text-sm font-medium text-amber">
          {problem}
        </p>
      )}
      {evidence.files.length > 0 && (
        <ul className="space-y-1 text-sm" aria-label="Attached files">
          {evidence.files.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between gap-3 rounded-control border border-line px-3 py-1.5"
            >
              <span className="min-w-0 break-all">
                {f.name}{" "}
                <span className="text-xs text-muted">({kb(f.size)})</span>
              </span>
              <button
                type="button"
                className="shrink-0 text-xs font-semibold text-ocean hover:underline"
                onClick={() => evidence.removeFile(f.id)}
                aria-label={`Remove ${f.name}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
