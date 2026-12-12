import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Accessible modal dialog: focus moves in on open and back on close, Escape and
 * backdrop click close it, Tab is trapped inside, and page scroll is locked.
 */
export function Modal({ open, onClose, title, children, description, size = "md", focusPanel = false }: { open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode; size?: "md" | "lg"; /** Focus the dialog itself on open (for read-only content), not its first control. */ focusPanel?: boolean }) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const focusFirst = window.setTimeout(() => {
      const target = (focusPanel ? null : panelRef.current?.querySelector<HTMLElement>("input,select,textarea,button:not([data-close])")) ?? panelRef.current;
      target?.focus({ preventScroll: true });
    }, 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusFirst);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus();
    };
  }, [open, focusPanel]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center p-4 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-abyss/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.15 } }}
            className={`relative max-h-[88vh] w-full overflow-y-auto rounded-card bg-white p-6 shadow-lift outline-none sm:p-8 ${size === "lg" ? "max-w-3xl" : "max-w-lg"}`}
          >
            <button data-close onClick={onClose} className="absolute top-4 right-4 rounded-md p-1.5 text-muted transition-colors hover:bg-frost hover:text-ink" aria-label="Close dialog">
              <X className="size-5" />
            </button>
            <h2 id={titleId} className="pr-8 text-2xl font-bold">
              {title}
            </h2>
            {description && <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>}
            <div className="mt-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
