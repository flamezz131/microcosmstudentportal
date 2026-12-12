import { cn } from "@/lib/utils";

const marks = {
  GitHub: "M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.55v-2.1c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.09 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.08-.12-.3-.51-1.47.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.23 2.75.12 3.05.73.8 1.18 1.82 1.18 3.08 0 4.42-2.7 5.39-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.5 11.5 0 0 0 12 .5Z",
  LinkedIn: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.02H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
};
export const Mark = ({ site, className }: { site: keyof typeof marks; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-4", className)}>
    <path d={marks[site]} />
  </svg>
);

/** GitHub and LinkedIn icons. An icon stays faint until the student links that account. */
export function ProfileLinks({ github, linkedin, name }: { github: string; linkedin: string; name: string }) {
  return (
    <span className="flex items-center gap-1">
      {([["GitHub", github], ["LinkedIn", linkedin]] as const).map(([site, url]) =>
        url ? (
          <a key={site} href={url} target="_blank" rel="noreferrer noopener" aria-label={`${name} on ${site}`} title={site} className="rounded-control p-1.5 text-ocean hover:bg-frost">
            <Mark site={site} />
          </a>
        ) : (
          <span key={site} title={`${site} not linked yet`} className="p-1.5 text-muted/35">
            <Mark site={site} />
            <span className="sr-only">{site} not linked yet</span>
          </span>
        ),
      )}
    </span>
  );
}

/** One line per account, with a clear note when it is missing. */
export function ProfileLinkList({ github, linkedin }: { github: string; linkedin: string }) {
  return (
    <ul className="space-y-2 text-sm">
      {([["GitHub", github], ["LinkedIn", linkedin]] as const).map(([site, url]) => (
        <li key={site} className="flex items-center gap-2.5">
          <Mark site={site} className={cn("shrink-0", url ? "text-ocean" : "text-muted/50")} />
          {url ? (
            <a href={url} target="_blank" rel="noreferrer noopener" className="min-w-0 truncate font-semibold text-ocean hover:underline">
              {url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </a>
          ) : (
            <span className="text-muted">{site} not linked yet</span>
          )}
        </li>
      ))}
    </ul>
  );
}
