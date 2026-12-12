import { useRef, useState } from "react";
import { studentApi } from "@/modules/student/services";
import { errorMessage } from "@/modules/student/components/forms";
import { useToast } from "@/context/ToastContext";
import { save } from "../api";

/** Add, change or remove the student's own profile photo. */
export function PhotoControls({ hasPhoto }: { hasPhoto: boolean }) {
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>, done: string) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      toast({ title: done });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const pick = (file: File | undefined) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setError("Choose an image up to 5 MB.");
    void run(async () => {
      const { id } = await studentApi.uploadFile(file);
      await save("PUT", "/me/photo", { fileId: id });
    }, "Photo saved");
  };

  return (
    <div className="mt-3 text-sm">
      <div className="flex justify-center gap-4">
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="font-semibold text-ocean hover:underline disabled:opacity-60">
          {busy ? "Saving…" : hasPhoto ? "Change photo" : "Add a photo"}
        </button>
        {hasPhoto && !busy && (
          <button type="button" onClick={() => void run(() => save("PUT", "/me/photo", { fileId: null }), "Photo removed")} className="font-semibold text-muted hover:underline">
            Remove
          </button>
        )}
      </div>
      <input ref={input} type="file" accept=".png,.jpg,.jpeg,.webp" className="sr-only" aria-label="Profile photo" onChange={(e) => pick(e.target.files?.[0])} />
      {error && (
        <p role="alert" className="mt-2 font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
