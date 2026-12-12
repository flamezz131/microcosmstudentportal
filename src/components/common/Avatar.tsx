import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Round avatar. Demo profiles use generated initials instead of real photos, so no real person
 * is associated with fictional data. Pass `src` only for verified people: the photo covers the
 * initials, and if it fails to load the initials show instead.
 */
export function Avatar({ initials, hue, src, size = "md", className }: { initials: string; hue: number; src?: string; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  const sizes = { sm: "size-10 text-sm", md: "size-14 text-lg", lg: "size-20 text-2xl", xl: "size-32 text-4xl" };
  const [failed, setFailed] = useState(false);
  return (
    <span
      aria-hidden
      className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full font-display font-bold text-white", sizes[size], className)}
      style={{ background: `hsl(${hue} 38% 30%)` }}
    >
      <span className="relative tracking-tight">{initials}</span>
      {src && !failed && <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover object-[center_30%]" />}
    </span>
  );
}
