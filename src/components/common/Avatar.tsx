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
      style={{ background: `hsl(${hue} 38% 30%)` }}
    >
      <span className="relative tracking-tight">{initials}</span>
    </span>
  );
}
