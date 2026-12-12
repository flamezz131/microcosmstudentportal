import type { FormEvent, ReactNode } from "react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import { useAction } from "./useAction";

export const FormError = ({ error }: { error: string | null }) =>
  error ? (
    <p role="alert" className="text-sm font-medium text-danger">
      {error}
    </p>
  ) : null;

interface Props {
  title: string;
  description?: string;
  submitLabel: string;
  danger?: boolean;
  done?: string;
  /** After a successful save, and on cancel. A dialog that shows a result instead passes only onCancel. */
  onClose?: () => void;
  onCancel?: () => void;
  onSubmit: (form: FormData) => Promise<unknown>;
  children?: ReactNode;
}

/** A dialog holding one form. Fields are plain named inputs; onSubmit gets the FormData. Mount it only while open. */
export function FormDialog({ title, description, submitLabel, danger, done, onClose, onCancel = onClose, onSubmit, children }: Props) {
  const { busy, error, run } = useAction();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (await run(() => onSubmit(form), done)) onClose?.();
  };
  return (
    <Modal open onClose={() => onCancel?.()} title={title} description={description}>
      <form onSubmit={submit} className="space-y-4">
        {children}
        <FormError error={error} />
        <div className="flex justify-end gap-3 pt-1">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy} className={danger ? "bg-[#b3261e] text-white hover:bg-[#96201a]" : undefined}>
            {busy ? "Saving…" : submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
