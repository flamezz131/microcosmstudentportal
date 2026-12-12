import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** White card with an optional heading row. */
export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-card border border-line bg-white p-5 shadow-soft",
        className,
      )}
    >
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-bold">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
