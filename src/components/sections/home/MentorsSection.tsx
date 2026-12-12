import { motion } from "motion/react";
import { useState } from "react";
import { Quote } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { Avatar } from "@/components/common/Avatar";
import { DemoBadge } from "@/components/ui/badge";
import { avp, mentors } from "@/data/mentors";
import { inView } from "@/lib/motion";
import type { Mentor } from "@/data/mentors";

/** Photo laid over the initials tile; if it fails to load it removes itself and the initials show. */
function PhotoCover({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover object-[center_20%]" />;
}

function MentorCard({ m, from }: { m: Mentor; from: "left" | "right" }) {
  return (
    <StaggerItem from={from}>
      <div className="flex h-full items-center gap-5 rounded-xl border border-line bg-white p-5 transition-transform duration-300 hover:-translate-y-0.5">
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
        <div className="min-w-0">
          <p className="text-lg leading-snug font-semibold text-ink">{m.name}</p>
          <p className="mt-1 text-sm font-medium text-ocean">{m.role}</p>
        </div>
      </div>
    </StaggerItem>
  );
}

/**
 * The AVP card runs across the full width on top (photo, write-up and a note).
 * The four mentors sit below in a 2 by 2 grid: photo, name and designation.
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
              <p className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-ocean md:justify-start">
                {avp.title}
                {avp.isDemo && <DemoBadge />}
              </p>
              <h3 className="mt-2 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-semibold text-ink">{avp.name}</h3>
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
