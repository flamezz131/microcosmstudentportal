import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, Menu, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LogoLockup } from "@/components/common/LogoLockup";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { HomeLogoDock } from "@/components/navigation/HomeLogoDock";
import { MobileNav } from "@/components/navigation/MobileNav";
import { mainNav } from "@/data/site";
import { activeGroup } from "@/lib/nav";
import { cn } from "@/lib/utils";
import type { NavGroup } from "@/types";

/** Plain links in the site's text font (Source Sans 3), used for every item in the top bar. */
const barLink = "rounded-sm font-sans text-[0.95rem] font-medium tracking-[0.01em] text-white transition-opacity hover:opacity-70";

/**
 * Sticky site navigation, laid out like an editorial storefront: links on the left, the logo centred,
 * account items on the right, all on the same edge as the hero text. Transparent over the hero,
 * tinted once the page scrolls.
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
  // The bar is always visible: transparent over the top of the page, tinted once the page scrolls.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const solid = false; // the bar is always deep indigo, so the links stay light
  const current = activeGroup(pathname);
  // Home page: the top bar's logo is hidden and the logos fly in from the hero instead (HomeLogoDock).
  const isHome = pathname === "/";
  const navLogoRef = useRef<HTMLAnchorElement>(null);

  return (
    <>
      <a href="#main" className="sr-only z-[70] rounded bg-white px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color,backdrop-filter] duration-300",
          // Fully clear over the top of the page (no blur band); tinted and blurred once it scrolls.
          "border-b",
          scrolled || openMenu || mobileOpen ? "border-white/10 bg-navy/55 backdrop-blur-xl backdrop-saturate-150" : "border-transparent bg-transparent",
        )}
      >
        {/* Three columns on one edge with the hero: links on the left, the logo centred, account items on the right. */}
        <div className="edge-x grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="flex items-center">
            <nav aria-label="Main" className="hidden lg:block">
              <ul className="flex items-center gap-9" onMouseLeave={() => setOpenMenu(null)}>
                {mainNav.map((group) => (
                  <NavItem key={group.label} group={group} solid={solid} active={current === group.label} open={openMenu === group.label} setOpen={(o) => setOpenMenu(o ? group.label : null)} />
                ))}
              </ul>
            </nav>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="-ml-2 grid size-10 place-items-center rounded-md text-white transition-colors hover:bg-white/10 lg:hidden"
            >
              <Menu className="size-6" />
            </button>
          </div>

          {/* Logos with a small spaced line underneath naming the team, centred as one lockup.
              On the home page this spot is only the landing place: HomeLogoDock flies the logos here from the hero. */}
          <Link ref={navLogoRef} to="/" aria-label="Kumaraguru Microcosm Tech and Research Team: home" className={cn("justify-self-center rounded-md", isHome && "invisible")}>
            <LogoLockup />
          </Link>

          <div className="flex items-center justify-end gap-7">
            <Link to="/get-involved" className={cn(barLink, "hidden lg:inline-flex")}>
              Join Us
            </Link>
            <Link to="/login" className={cn(barLink, "hidden items-center gap-2 lg:inline-flex")}>
              <UserRound className="size-[1.15rem]" strokeWidth={1.6} aria-hidden />
              Login
            </Link>
            <ThemeToggle className="-mr-2 border-transparent bg-transparent hover:bg-white/10" />
          </div>
        </div>
      </motion.header>
      {isHome && <HomeLogoDock anchor={navLogoRef} hidden={mobileOpen} />}
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} current={current} />
    </>
  );
}

function NavItem({ group, solid, active, open, setOpen }: { group: NavGroup; solid: boolean; active: boolean; open: boolean; setOpen: (o: boolean) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const base = cn("relative flex items-center gap-1 py-2", barLink, solid && "text-ink");
  // The current page gets a fine rule under its label.
  const indicator = active && (
    <motion.span layoutId="nav-active" className={cn("absolute inset-x-0 bottom-0.5 h-px", solid ? "bg-ink" : "bg-white")} transition={{ type: "spring", stiffness: 380, damping: 32 }} />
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
