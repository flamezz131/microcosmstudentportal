import { useState } from "react";
import { useToast } from "@/context/ToastContext";
import { errorMessage } from "@/modules/student/components/forms";

/** Runs a save, keeps its busy state and error, and shows a toast when it worked. */
export function useAction() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>, done?: string): Promise<boolean> => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (done) toast({ title: done });
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}
