import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Panel } from "@/modules/student/components/Panel";
import { timeAgo } from "@/modules/student/services/dates";
import { save } from "../api";
import { textLink } from "./format";
import { FormDialog, FormError } from "./FormDialog";
import { text } from "./formData";
import { useAction } from "./useAction";

interface Commit {
  sha: string;
  html_url: string;
  commit: { message: string; author: { name: string; date: string } | null };
}
interface Contributor {
  login: string;
  contributions: number;
}

const repoName = (url: string) => /^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/i.exec(url);

async function fromGitHub<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${path}`, { headers: { Accept: "application/vnd.github+json" } }).catch(() => {
    throw new Error("Cannot reach GitHub right now.");
  });
  if (res.status === 404) throw new Error("GitHub does not show this repository. It may be private or the link may be wrong.");
  if (res.status === 403 || res.status === 429) throw new Error("GitHub's hourly limit is used up. Try again later.");
  if (!res.ok) throw new Error("GitHub could not answer. Try again later.");
  return res.json() as Promise<T>;
}

/** The linked repository, with its latest commits and contributors as evidence. Reads public repositories only. */
export function RepoPanel({ url, projectId, canEdit }: { url: string; projectId: string; canEdit: boolean }) {
  const { busy, error, run } = useAction();
  const [editing, setEditing] = useState(false);
  const [found, setFound] = useState<{ url: string; commits: Commit[]; people: Contributor[] } | null>(null);
  const match = repoName(url);
  const data = found?.url === url ? found : null;

  const load = () =>
    void run(async () => {
      const name = `${match![1]}/${match![2]}`;
      const [commits, people] = await Promise.all([fromGitHub<Commit[]>(`${name}/commits?per_page=6`), fromGitHub<Contributor[]>(`${name}/contributors?per_page=6`)]);
      setFound({ url, commits, people });
    });

  return (
    <Panel
      title="Repository"
      action={
        canEdit && (
          <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
            {url ? "Change link" : "Connect repository"}
          </Button>
        )
      }
    >
      {url ? (
        <a href={url} target="_blank" rel="noreferrer noopener" className={`${textLink} text-sm break-all`}>
          {url}
        </a>
      ) : (
        <p className="text-sm text-muted">No repository connected yet.</p>
      )}
      {match && !data && (
        <div className="mt-3">
          <Button size="sm" variant="secondary" disabled={busy} onClick={load}>
            {busy ? "Loading…" : "Show latest commits"}
          </Button>
        </div>
      )}
      <FormError error={error} />
      {data && (
        <div className="mt-4 grid gap-6 md:grid-cols-[1.6fr_1fr]">
          <div>
            <h3 className="text-sm font-bold">Latest commits</h3>
            <ul className="mt-2 space-y-2.5 text-sm">
              {data.commits.map((c) => (
                <li key={c.sha}>
                  <a href={c.html_url} target="_blank" rel="noreferrer noopener" className="line-clamp-1 hover:text-ocean hover:underline">
                    {c.commit.message.split("\n")[0]}
                  </a>
                  <span className="text-xs text-muted">
                    {c.commit.author?.name} {c.commit.author && `· ${timeAgo(c.commit.author.date)}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold">Contributors</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {data.people.map((p) => (
                <li key={p.login} className="flex justify-between gap-3">
                  <span className="truncate">{p.login}</span>
                  <span className="text-muted tabular-nums">{p.contributions} commits</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {editing && (
        <FormDialog title="Project repository" submitLabel="Save link" done="Repository saved" onClose={() => setEditing(false)} onSubmit={(f) => save("PATCH", `/projects/${projectId}`, { repoUrl: text(f, "repoUrl") })}>
          <Field id="repo-url" label="GitHub link" hint="For example https://github.com/team/project">
            <Input id="repo-url" name="repoUrl" type="url" defaultValue={url} />
          </Field>
        </FormDialog>
      )}
    </Panel>
  );
}
