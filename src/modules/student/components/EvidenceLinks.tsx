import { useState } from "react";
import { studentApi } from "../services";
import { fileLinkName, isFileLink } from "../services/rules";
import { errorMessage } from "./forms";

/** A saved evidence list: web links open in a new tab, uploaded files are fetched with the student's sign-in and then opened. */
export function EvidenceLinks({
  links,
  className = "space-y-0.5",
}: {
  links: string[];
  className?: string;
}) {
  const [error, setError] = useState<string | null>(null);

  const open = async (link: string) => {
    setError(null);
    try {
      const blob = await studentApi.downloadFile(link);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileLinkName(link);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <ul className={className}>
        {links.map((l) => (
          <li key={l}>
            {isFileLink(l) ? (
              <button
                type="button"
                onClick={() => void open(l)}
                className="break-all text-left text-ocean hover:underline"
              >
                {fileLinkName(l)}{" "}
                <span className="text-xs text-muted">(file)</span>
              </button>
            ) : (
              <a
                href={l}
                target="_blank"
                rel="noreferrer noopener"
                className="break-all text-ocean hover:underline"
              >
                {l}
              </a>
            )}
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-1 text-sm font-medium text-amber">
          {error}
        </p>
      )}
    </>
  );
}
