import { motion } from "motion/react";
import type { ReactNode } from "react";
import { DemoBadge } from "@/components/ui/badge";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { fadeUp, stagger } from "@/lib/motion";
import { usesBackend } from "@/services/auth";

/** Shared frame for the portal pages: a title with a short line, then the content. Practice data is tagged "Demo". */
export function PortalPage({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  useDocumentTitle(title);
  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={stagger(0.08)}
      className="mx-auto max-w-7xl"
    >
      <motion.header
        variants={fadeUp}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[clamp(1.7rem,3.2vw,2.4rem)] font-bold">
              {title}
            </h1>
            {!usesBackend && <DemoBadge />}
          </div>
          {subtitle && <div className="mt-1.5 max-w-2xl text-muted">{subtitle}</div>}
        </div>
        {actions}
      </motion.header>
      <motion.div variants={fadeUp} className="mt-8">
        {children}
      </motion.div>
    </motion.div>
  );
}
