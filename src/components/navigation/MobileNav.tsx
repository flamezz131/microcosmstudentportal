import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/common/Logo";
import { ButtonLink } from "@/components/ui/button";
import { mainNav } from "@/data/site";
import { cn } from "@/lib/utils";

/** Slide-in navigation drawer for small screens, with accordion sub-menus. */
export function MobileNav({ open, onClose, current }: { open: boolean; onClose: () => void; current: string | null }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <motion.div className="absolute inset-0 bg-abyss/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ x: "100%" }}
            animate={{ x: 0, transition: { type: "spring", stiffness: 320, damping: 34 } }}
            exit={{ x: "100%", transition: { duration: 0.22 } }}
            className="absolute inset-y-0 right-0 flex w-[min(24rem,88vw)] flex-col bg-white shadow-lift"
          >
            <div className="flex h-[4.5rem] items-center justify-between border-b border-line px-5">
              <Logo />
              <button onClick={onClose} className="grid size-10 place-items-center rounded-md text-ink hover:bg-frost" aria-label="Close menu">
                <X className="size-6" />
              </button>
            </div>
            <ul className="flex-1 overflow-y-auto px-3 py-4">
              {mainNav.map((group, i) => (
                <motion.li key={group.label} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.05 + i * 0.04 } }} className="border-b border-line/70 last:border-0">
                  {group.children ? (
                    <>
                      <button
                        onClick={() => setExpanded(expanded === group.label ? null : group.label)}
                        aria-expanded={expanded === group.label}
                        className={cn("flex w-full items-center justify-between px-3 py-4 text-left text-lg font-semibold", current === group.label && "text-ocean")}
                      >
                        {group.label}
                        <ChevronDown className={cn("size-5 transition-transform", expanded === group.label && "rotate-180")} aria-hidden />
                      </button>
                      <AnimatePresence initial={false}>
                        {expanded === group.label && (
                          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-3">
                            {group.children.map((item) => (
                              <li key={item.to}>
                                <Link to={item.to} className="block rounded-md px-5 py-2.5 text-[0.95rem] text-muted hover:bg-cloud hover:text-ink">
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </>
                  ) : (
                    <Link to={group.to} className={cn("block px-3 py-4 text-lg font-semibold", current === group.label && "text-ocean")}>
                      {group.label}
                    </Link>
                  )}
                </motion.li>
              ))}
            </ul>
            <div className="grid gap-3 border-t border-line p-5">
              <ButtonLink to="/get-involved" variant="secondary">
                Get Involved
              </ButtonLink>
              <ButtonLink to="/login">Login to the portal</ButtonLink>
            </div>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>
  );
}
