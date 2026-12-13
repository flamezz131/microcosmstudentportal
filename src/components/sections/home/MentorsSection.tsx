import { motion } from "motion/react";
import { useState } from "react";
import { Quote } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { Avatar } from "@/components/common/Avatar";
import { DemoBadge } from "@/components/ui/badge";
import { avp, mentors } from "@/data/mentors";
import { inView } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Mentor } from "@/data/mentors";

/** Small LinkedIn logo linking to a person's profile (opens in a new tab). */
function LinkedInLink({ href, name, className }: { href?: string; name: string; className?: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} on LinkedIn (opens in a new tab)`}
      title={`${name} on LinkedIn`}
      className={cn("inline-grid size-8 shrink-0 place-items-center rounded-md text-[#0a66c2] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#0a66c2]/10 [html[data-theme=night]_&]:text-[#70b5f9]", className)}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
        <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.21 0 22.23 0Z" />
      </svg>
    </a>
  );
}

/** Photo laid over the initials tile; if it fails to load it removes itself and the initials show. */
function PhotoCover({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover object-[center_20%]" />;
}

function MentorCard({ m, from }: { m: Mentor; from: "left" | "right" }) {
  return (
    <StaggerItem from={from}>
      <div className="flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-transform duration-300 hover:-translate-y-0.5 sm:p-6">
        <div className="flex items-start gap-5">
          <motion.div
            aria-hidden
            initial={{ scale: 0.4, opacity: 0, rotate: -14 }}
            whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
            viewport={inView}
            transition={{ type: "spring", stiffness: 150, damping: 13, delay: 0.2 }}
            className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg font-display text-lg font-semibold text-white"
            style={{ background: `hsl(${m.hue} 38% 30%)` }}
          >
            {m.initials}
            {m.photo && <PhotoCover src={m.photo} />}
          </motion.div>
          <div className="min-w-0 flex-1 pt-1">
            <p className="text-lg leading-snug font-semibold text-ink">{m.name}</p>
            <p className="mt-1 text-sm font-medium text-ocean">{m.role}</p>
          </div>
          <LinkedInLink href={m.linkedin} name={m.name} className="-mt-1 -mr-1" />
        </div>
        {/* A short note, like the AVP's */}
        <p className="mt-4 border-t border-line pt-4 text-[0.95rem] leading-relaxed text-muted">{m.note}</p>
      </div>
    </StaggerItem>
  );
}

/**
 * The AVP card runs across the full width on top (photo, write-up and a note).
 * The four mentors sit below in a 2 by 2 grid: photo, name, designation, LinkedIn and a short note.
 */
export function MentorsSection() {
  return (
    <section id="mentors" aria-labelledby="mentors-title" className="bg-cloud py-14 lg:py-16">
      <div className="container-page">
        <h2 id="mentors-title" className="sr-only">
          Our AVP and mentors
        </h2>

        <div className="mx-auto max-w-6xl space-y-6">
          <Reveal from="scale" className="grid gap-8 rounded-xl border border-line bg-white p-7 md:grid-cols-[auto_1fr] md:gap-10 md:p-10">
            <motion.div initial={{ scale: 0.4, opacity: 0, rotate: -14 }} whileInView={{ scale: 1, opacity: 1, rotate: 0 }} viewport={inView} transition={{ type: "spring", stiffness: 130, damping: 13, delay: 0.3 }} className="mx-auto md:mx-0">
              <Avatar initials={avp.initials} hue={160} src={avp.photo} size="xl" className="size-32 text-4xl md:size-40 md:text-5xl" />
            </motion.div>
            <div className="text-center md:text-left">
              {/* Name on top, designation underneath (same order as the mentor cards) */}
              <div className="flex items-center justify-center gap-2 md:justify-start">
                <h3 className="text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-semibold text-ink">{avp.name}</h3>
                <LinkedInLink href={avp.linkedin} name={avp.name} />
              </div>
              <p className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-sm font-medium text-ocean md:justify-start">
                {avp.title}
                {avp.isDemo && <DemoBadge />}
              </p>
              <div className="mt-4 space-y-3 leading-relaxed text-muted">
                {avp.about.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="mt-5 flex gap-3 border-t border-line pt-5 text-left">
                <Quote className="mt-1 size-5 shrink-0 text-ocean/60" aria-hidden />
                <blockquote className="text-[1.05rem] leading-relaxed text-ink">{avp.note}</blockquote>
              </div>
            </div>
          </Reveal>

          <Stagger className="grid gap-4 sm:grid-cols-2" gap={0.1}>
            {mentors.map((m, i) => (
              <MentorCard key={m.id} m={m} from={i % 2 === 0 ? "left" : "right"} />
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
