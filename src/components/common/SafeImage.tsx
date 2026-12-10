import { useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** <img> that shows a branded gradient instead of a broken image if the source fails to load. */
export function SafeImage({ className, alt, onError, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div role="img" aria-label={alt} className={cn("bg-[radial-gradient(120%_120%_at_20%_10%,var(--color-aqua)_0%,var(--color-ocean)_40%,var(--color-navy)_100%)]", className)} />
    );
  }
  return (
    <img
      alt={alt}
      decoding="async"
      loading="lazy"
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      className={className}
      {...props}
    />
  );
}
