import { Loader2, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { QueryState } from "../hooks/useStudentData";

export function LoadingBlock({ label = "Loading" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 rounded-card border border-line bg-white px-6 py-16 text-muted"
    >
      <Loader2 className="size-5 animate-spin" aria-hidden />
      <span>{label}…</span>
    </div>
  );
}

export function ErrorBlock({
  error,
  onRetry,
}: {
  error: Error;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-card border border-red-500/30 bg-red-500/5 px-6 py-10 text-center"
    >
      <TriangleAlert className="mx-auto size-6 text-red-600" aria-hidden />
      <p className="mt-3 font-semibold">We could not load this</p>
      <p className="mt-1 text-sm text-muted">{error.message}</p>
      {onRetry && (
        <Button
          type="button"
          variant="secondary"
          className="mt-5"
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyBlock({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-card border border-dashed border-line px-6 py-12 text-center">
      <p className="font-semibold">{title}</p>
      {text && (
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">{text}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Shows loading, error or the finished content for a useStudentData result. */
export function Query<T>({
  state,
  label,
  children,
}: {
  state: QueryState<T>;
  label?: string;
  children: (data: T) => ReactNode;
}) {
  if (state.data !== null) return <>{children(state.data)}</>;
  if (state.error)
    return <ErrorBlock error={state.error} onRetry={state.refresh} />;
  return <LoadingBlock label={label} />;
}
