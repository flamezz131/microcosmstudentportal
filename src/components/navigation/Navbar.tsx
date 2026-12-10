import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Logo } from "@/components/common/Logo";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { MobileNav } from "@/components/navigation/MobileNav";
import { ButtonLink } from "@/components/ui/button";
import { mainNav } from "@/data/site";
import { activeGroup } from "@/lib/nav";
import { cn } from "@/lib/utils";
import type { NavGroup } from "@/types";

/**
 * Sticky site navigation. Transparent over the dark hero / page header,
 * solid once the page scrolls. Desktop dropdowns open on hover, click or keyboard.
 */
export function Navbar() {
  const { pathname, search, hash } = useLocation();
  // Menu state is tagged with the route it was opened on, so any navigation closes menus
  // without an effect (derived state instead of setState-in-effect).
  const routeKey = pathname + search + hash;
  const [menu, setMenu] = useState<{ route: string; desktop: string | null; mobile: boolean }>({ route: routeKey, desktop: null, mobile: false });
  const openMenu = menu.route === routeKey ? menu.desktop : null;
  const mobileOpen = menu.route === routeKey && menu.mobile;
  const setOpenMenu = (desktop: string | null) => setMenu({ route: routeKey, desktop, mobile: false });
  const setMobileOpen = (mobile: boolean) => setMenu({ route: routeKey, desktop: null, mobile });
  // On the home page the bar is hidden when the page opens and slides in once you start scrolling.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Only the home page starts without the bar; every inner page keeps it visible.
  const isHome = pathname === "/";
  const hideBar = isHome && !scrolled && !openMenu && !mobileOpen;
  const solid = false; // the bar is always deep indigo, so the links stay light
  const current = activeGroup(pathname);

  return (
    <>
      <a href="#main" className="sr-only z-[70] rounded bg-white px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <motion.header
        initial={isHome ? { y: "-100%", opacity: 1 } : { y: -24, opacity: 0 }}
        animate={{ y: hideBar ? "-100%" : 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color,backdrop-filter] duration-300",
          "border-b backdrop-blur-xl backdrop-saturate-150",
          scrolled || openMenu || mobileOpen ? "border-white/10 bg-navy/55" : "border-transparent bg-transparent",
        )}
      >
        <div className="container-page flex h-[4.5rem] items-center gap-6">
          <Link to="/" aria-label="Kumaraguru Microcosm Smart Portal: home" className="shrink-0 rounded-md">
            <Logo tone={solid ? "dark" : "light"} narrowHidesSecond />
          </Link>

          <nav aria-label="Main" className="mx-auto hidden lg:block">
            <ul className="flex items-center gap-1" onMouseLeave={() => setOpenMenu(null)}>
              {mainNav.map((group) => (
                <NavItem key={group.label} group={group} solid={solid} active={current === group.label} open={openMenu === group.label} setOpen={(o) => setOpenMenu(o ? group.label : null)} />
              ))}
            </ul>
          </nav>

          <div className="ml-auto hidden items-center gap-2 lg:ml-0 lg:flex">
            <Link to="/get-involved" className={cn("rounded-md px-3 py-2 text-sm font-medium transition-colors", solid ? "text-ink hover:text-ocean" : "text-white/85 hover:text-white")}>
              Partner With Us
            </Link>
            <ButtonLink to="/login" size="sm" variant={solid ? "primary" : "light"} className="px-4">
              Login <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" />
            </ButtonLink>
            <ThemeToggle className="ml-1" />
          </div>

          <ThemeToggle className="ml-auto lg:hidden" />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className={cn("grid size-10 place-items-center rounded-md transition-colors lg:hidden", solid ? "text-ink hover:bg-frost" : "text-white hover:bg-white/10")}
          >
            <Menu className="size-6" />
          </button>
        </div>
      </motion.header>
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} current={current} />
    </>
  );
}

function NavItem({ group, solid, active, open, setOpen }: { group: NavGroup; solid: boolean; active: boolean; open: boolean; setOpen: (o: boolean) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const base = cn("relative flex items-center gap-1 rounded-md px-3.5 py-2 text-sm font-medium transition-colors", solid ? "text-ink/80 hover:text-ink" : "text-white/80 hover:text-white", active && (solid ? "text-ocean" : "text-white"));
  const indicator = active && (
    <motion.span layoutId="nav-active" className={cn("absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full", solid ? "bg-brand" : "bg-white")} transition={{ type: "spring", stiffness: 380, damping: 32 }} />
  );

  // Close the dropdown on Escape or when focus leaves it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open, setOpen]);

  if (!group.children) {
    return (
      <li>
        <Link to={group.to} className={base} aria-current={active ? "page" : undefined}>
          {group.label}
          {indicator}
        </Link>
      </li>
    );
  }

  const menuId = `menu-${group.label.toLowerCase()}`;
  return (
    <li ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onBlur={(e) => !ref.current?.contains(e.relatedTarget as Node) && setOpen(false)}>
      <button
        className={base}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            window.setTimeout(() => ref.current?.querySelector<HTMLAnchorElement>(`#${menuId} a`)?.focus(), 30);
          }
        }}
      >
        {group.label}
        <ChevronDown className={cn("size-3.5 transition-transform duration-300", open && "rotate-180")} aria-hidden />
        {indicator}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.12 } }}
            className="absolute top-full left-1/2 w-[23rem] -translate-x-1/2 pt-3"
          >
            <div className="overflow-hidden rounded-card border border-line bg-white p-2 shadow-lift">
              <ul>
                {group.children.map((item, i) => (
                  <motion.li key={item.to} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.03 * i } }}>
                    <Link to={item.to} className="group/item flex items-start gap-3 rounded-[10px] px-3 py-2.5 transition-colors hover:bg-cloud focus-visible:bg-cloud">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-glow transition-colors group-hover/item:bg-ocean" aria-hidden />
                      <span>
                        <span className="block text-sm font-semibold text-ink">{item.label}</span>
                        {item.description && <span className="block text-[0.8rem] text-muted">{item.description}</span>}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <Link to={group.to} className="mt-1 flex items-center justify-between rounded-[10px] bg-frost px-3 py-2.5 text-[0.8rem] font-semibold text-ocean transition-colors hover:bg-glow/50">
                Explore {group.label.toLowerCase()} <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
