import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { roleCards, roleOrder } from "@/data/roles";
import { fadeUp, stagger } from "@/lib/motion";
import type { Role } from "@/types";

/** Three role cards; choosing one moves to the role-specific sign-in form. */
export function RoleSelection({ onSelect }: { onSelect: (role: Role) => void }) {
  return (
    <motion.ul initial="hidden" animate="show" variants={stagger(0.08, 0.1)} className="grid gap-4" aria-label="Choose your role">
      {roleOrder.map((role) => {
        const card = roleCards[role];
        const Icon = card.icon;
        return (
          <motion.li key={role} variants={fadeUp}>
            <motion.button
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelect(role)}
              className="spotlight group relative flex w-full items-start gap-5 overflow-hidden rounded-card border border-line bg-white p-5 text-left shadow-soft transition-[border-color,box-shadow] hover:border-glow hover:shadow-lift sm:p-6"
              style={{ ["--accent" as string]: card.accent }}
            >
              <span className="absolute inset-y-0 left-0 w-1 bg-[var(--accent)] opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
              <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-[var(--accent)] text-white transition-transform duration-300 group-hover:scale-105">
                <Icon className="size-6" aria-hidden />
              </span>
              <span className="flex-1">
                <span className="block text-lg font-bold text-ink">{card.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{card.description}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ocean">
                  {card.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </span>
            </motion.button>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
