import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * Button styles (shadcn/ui pattern). Use <Button> for actions and <ButtonLink> for navigation.
 * Primary = aqua→blue gradient that slides on hover, with a light sweep (.shine) and blue glow.
 */
export const buttonVariants = cva(
  "group/btn relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium transition-[background-color,background-position,color,border-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] select-none disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "shine bg-[linear-gradient(120deg,#14b8d4_0%,#2f6df6_45%,#1f4fd8_70%,#14b8d4_100%)] bg-[length:220%_100%] bg-[position:0%_0] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_10px_28px_-12px_rgb(31_90_224/0.75)] hover:bg-[position:100%_0] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_16px_36px_-12px_rgb(31_90_224/0.85)]",
        secondary: "border border-line bg-white text-ink shadow-soft hover:border-ocean/35 hover:text-ocean",
        ghost: "text-ink hover:bg-frost",
        light: "shine bg-white text-navy shadow-[0_10px_30px_-12px_rgb(0_0_0/0.5)] hover:shadow-[0_14px_40px_-12px_rgb(20_184_212/0.55)]",
        "outline-light": "border border-white/30 bg-white/5 text-white backdrop-blur-md hover:border-glow/70 hover:bg-white/10",
        link: "h-auto px-0 text-ocean underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-3.5 text-sm",
        md: "h-11 px-5 text-[0.95rem]",
        lg: "h-13 px-6 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Variants {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, type = "button", ...props }, ref) => (
  <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
));
Button.displayName = "Button";

export interface ButtonLinkProps extends LinkProps, Variants {}

export function ButtonLink({ className, variant, size, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

/** Arrow that nudges right when its parent button is hovered. */
export function ArrowNudge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cn("transition-transform duration-300 ease-out group-hover/btn:translate-x-1", className)}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}
