import { AlertTriangle, Inbox, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Skeleton grid shown while content loads. Keeps layout height stable. */
export function CardGridSkeleton({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading content" className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-card border border-line bg-white">
          <div className="aspect-[4/3] animate-pulse bg-frost" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-24 animate-pulse rounded bg-frost" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-frost" />
            <div className="h-3 w-full animate-pulse rounded bg-frost" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-frost" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-card border border-line bg-white px-6 py-14 text-center">
      <AlertTriangle className="size-8 text-amber" aria-hidden />
      <h3 className="mt-4 text-lg font-semibold">Something went wrong</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{message ?? "We could not load this content. Please try again."}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-6" onClick={onRetry}>
          <RotateCcw /> Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line bg-white/60 px-6 py-14 text-center">
      <Inbox className="size-8 text-glow" aria-hidden />
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{text}</p>
    </div>
  );
}
