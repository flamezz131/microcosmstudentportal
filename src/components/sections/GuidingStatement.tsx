import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

/**
 * "What guides our work": vision, mission and approach written as one statement.
 * The three key phrases are set in bold ink; the rest stays softer, so it reads as one sentence flow.
 */
export function GuidingStatement({ size = "lg", className }: { size?: "md" | "lg"; className?: string }) {
  return (
    <Reveal className={cn("relative border-l-2 border-ocean pl-6 sm:pl-8", className)}>
      <p className={cn("font-display leading-[1.4] tracking-[-0.01em] text-muted", size === "lg" ? "text-[clamp(1.35rem,2.5vw,2.05rem)]" : "text-[clamp(1.1rem,1.7vw,1.35rem)]")}>
        We work towards a campus and community where <strong className="font-semibold text-ink">sustainability decisions are guided by evidence</strong>. Students take on{" "}
        <strong className="font-semibold text-ink">real responsibility in real projects</strong>, supported by mentors, data and responsible technology. We learn by contributing,{" "}
        <strong className="font-semibold text-ink">measure what matters</strong> and share our knowledge openly.
      </p>
    </Reveal>
  );
}
