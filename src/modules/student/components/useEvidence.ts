import { useCallback, useState } from "react";
import { parseLinks } from "./forms";
import type { UploadedFile } from "../types";

/** State for a proof section: typed web links plus uploaded files. */
export function useEvidence() {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const addFile = useCallback(
    (f: UploadedFile) => setFiles((all) => [...all, f]),
    [],
  );
  const removeFile = useCallback(
    (id: string) => setFiles((all) => all.filter((f) => f.id !== id)),
    [],
  );
  const reset = useCallback(() => {
    setText("");
    setFiles([]);
  }, []);

  return {
    text,
    setText,
    files,
    addFile,
    removeFile,
    reset,
    /** Typed links followed by uploaded file links, ready to send. */
    all: () => [...parseLinks(text), ...files.map((f) => f.link)],
  };
}

export type Evidence = ReturnType<typeof useEvidence>;
