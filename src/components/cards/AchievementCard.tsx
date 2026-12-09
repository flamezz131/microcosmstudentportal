import { motion } from "motion/react";
import { SafeImage } from "@/components/common/SafeImage";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { cn, formatDate } from "@/lib/utils";
import { achievementIcons } from "@/data/achievementIcons";
import type { Achievement } from "@/types";



/** Achievement card with a recognition badge; shows its photo when one exists. */
export function AchievementCard({ achievement, className }: { achievement: Achievement; className?: string }) {
  const Icon = achievementIcons[achievement.category];
  return (
    <motion.article whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300, damping: 24 }} className={cn("spotlight group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition-shadow hover:shadow-lift", className)}>
      {achievement.image && (
        <div className="aspect-[16/9] overflow-hidden">
          <SafeImage src={achievement.image} alt={achievement.imageAlt ?? ""} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-frost text-ocean ring-1 ring-glow/60 transition-colors group-hover:bg-ocean group-hover:text-white">
            <Icon className="size-5" aria-hidden />
          </span>
          <div className="flex items-center gap-2">
            {achievement.isDemo && <DemoBadge />}
            <Badge tone="outline">{achievement.category}</Badge>
          </div>
        </div>
        <h3 className="mt-5 text-lg leading-snug font-bold">{achievement.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{achievement.summary}</p>
        <p className="mt-auto pt-5 text-xs font-medium text-muted">
          {achievement.people} · {formatDate(achievement.date)}
        </p>
      </div>
    </motion.article>
  );
}
