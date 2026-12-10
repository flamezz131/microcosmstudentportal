import { motion } from "motion/react";
import { inView } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SafeImage } from "@/components/common/SafeImage";

/**
 * Image that is unveiled with a clip-path wipe when it enters the viewport.
 * The wrapper keeps its size from the start (aspect ratio), so there is no layout shift.
 */
export function ImageReveal({
  src,
  alt,
  className,
  imgClassName,
  objectPosition,
  direction = "up",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  direction?: "up" | "left";
  priority?: boolean;
}) {
  const hidden = direction === "up" ? "inset(100% 0% 0% 0%)" : "inset(0% 100% 0% 0%)";
  return (
    <motion.div
      className={cn("relative overflow-hidden", className)}
      initial={{ clipPath: hidden }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={inView}
      transition={{ duration: 1.1, ease: [0.77, 0, 0.175, 1] }}
    >
      <motion.div
        className="size-full"
        initial={{ scale: 1.18 }}
        whileInView={{ scale: 1 }}
        viewport={inView}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <SafeImage src={src} alt={alt} loading={priority ? "eager" : "lazy"} style={{ objectPosition }} className={cn("size-full object-cover", imgClassName)} />
      </motion.div>
    </motion.div>
  );
}
