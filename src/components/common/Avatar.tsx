import { cn } from "@/lib/utils";

/**
 * Generated initials avatar. Used for demo profiles instead of real photos,
 * so no real person is associated with fictional data.
 */
export function Avatar({ initials, hue, size = "md", className }: { initials: string; hue: number; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  const sizes = { sm: "size-10 text-sm", md: "size-14 text-lg", lg: "size-20 text-2xl", xl: "size-32 text-4xl" };
  return (
    <span
      aria-hidden
      className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full font-display font-bold text-white", sizes[size], className)}
      style={{ background: `radial-gradient(120% 120% at 25% 15%, hsl(${hue} 45% 52%) 0%, hsl(${hue} 55% 30%) 55%, hsl(${hue} 60% 16%) 100%)` }}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgb(255_255_255/0.18),transparent_45%)]" />
      <span className="relative tracking-tight">{initials}</span>
    </span>
  );
}
