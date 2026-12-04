import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BarChart3, BookOpen, BrainCircuit, Briefcase, ChevronDown, ClipboardList, Code2, Compass, FileUp,
  Gauge, History, LayoutDashboard, Menu, Moon, Settings, ShieldCheck, Sun, Target, User, X,
  type LucideIcon,
} from "lucide-react";
import * as ThemeCtx from "../theme/ThemeContext";
import "./Layout.css";

/* ───────────────────────── Navigation ───────────────────────── */

type Item = { to: string; label: string; icon: LucideIcon };

// Shown directly in the bar.
const PRIMARY: Item[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/predict", label: "Predict", icon: Gauge },
  { to: "/roadmap", label: "Roadmap", icon: Compass },
  { to: "/dsa", label: "DSA 150", icon: Code2 },
  { to: "/opportunities", label: "Jobs", icon: Briefcase },
];
// Tucked under "More" so the bar stays readable.
const MORE: Item[] = [
  { to: "/skill-gap", label: "Skill gap", icon: Target },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/results-upload", label: "Upload results", icon: FileUp },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/model", label: "Model lab", icon: BrainCircuit },
  { to: "/history", label: "History", icon: History },
];
const ACCOUNT: Item[] = [
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/onboarding", label: "Update my answers", icon: ClipboardList },
  { to: "/admin", label: "Admin", icon: ShieldCheck },
];

/* ───────────────────────── Theme switch ─────────────────────────
   Uses useTheme() from your ThemeContext when it exists, and quietly hides itself if it doesn't.
   It understands { theme, toggle } / { theme, toggleTheme } / { theme, setTheme }. */

type ThemeShape = { theme?: string; mode?: string; toggle?: () => void; toggleTheme?: () => void; setTheme?: (t: string) => void };
const useThemeCtx: () => ThemeShape =
  (ThemeCtx as unknown as { useTheme?: () => ThemeShape }).useTheme ?? (() => ({}));

export function ThemeSwitch() {
  const t = useThemeCtx();
  const isDark = (t.theme ?? t.mode) !== "light";
  const flip = t.toggle ?? t.toggleTheme ?? (t.setTheme ? () => t.setTheme?.(isDark ? "light" : "dark") : undefined);
  if (!flip) return null;
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button type="button" className="pl-icon-btn" onClick={flip} aria-label={label} title={label}>
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}

/* ───────────────────────── Helpers ───────────────────────── */

function readProfileName(): string {
  try {
    const p = JSON.parse(localStorage.getItem("placementiq.profile") ?? "null") as { name?: unknown } | null;
    return typeof p?.name === "string" ? p.name.trim() : "";
  } catch {
    return "";
  }
}
const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

function LogoMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
      <rect width="30" height="30" rx="9" fill="#ff6b5b" />
      <rect x="7" y="16" width="4" height="7" rx="1.5" fill="#14213d" />
      <rect x="13" y="11" width="4" height="12" rx="1.5" fill="#14213d" />
      <rect x="19" y="6" width="4" height="17" rx="1.5" fill="#14213d" />
    </svg>
  );
}

/** A button that opens a small panel. Closes on outside click, Escape, or when you pick a link. */
function Disclosure({
  label, buttonClass, button, align = "left", active = false, children,
}: {
  label?: string; buttonClass: string; button: ReactNode; align?: "left" | "right"; active?: boolean; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="pl-pop" ref={rootRef}>
      <button
        ref={btnRef} type="button" className={buttonClass} aria-label={label}
        aria-expanded={open} data-active={active || undefined} onClick={() => setOpen((o) => !o)}
      >
        {button}
      </button>
      {open && <div className={`pl-panel pl-panel-${align}`}>{children}</div>}
    </div>
  );
}

function ItemLink({ item }: { item: Item }) {
  const Icon = item.icon;
  return (
    <NavLink to={item.to} className="pl-item">
      <Icon size={17} aria-hidden="true" />
      <span>{item.label}</span>
    </NavLink>
  );
}

/* ───────────────────────── Top bar ───────────────────────── */

function TopBar() {
  const { pathname } = useLocation();
  const [sheetOpen, setSheetOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Re-read the saved name on each navigation so finishing onboarding updates the avatar straight away.
  const name = useMemo(readProfileName, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const initials = initialsOf(name);
  const moreActive = MORE.some((i) => pathname.startsWith(i.to));

  useEffect(() => setSheetOpen(false), [pathname]);

  // Mobile sheet: Escape / outside click close it, page scroll is locked, and it closes on wide screens.
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheetOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setSheetOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1000px)");
    const onWide = () => mq.matches && setSheetOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    mq.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      mq.removeEventListener("change", onWide);
    };
  }, [sheetOpen]);

  return (
    <header className="pl-top" ref={headerRef}>
      <div className="pl-bar">
        <Link to="/" className="pl-logo" aria-label="PlacementIQ home">
          <LogoMark />
          <span>PlacementIQ</span>
        </Link>

        <nav className="pl-nav" aria-label="Main">
          {PRIMARY.map((i) => (
            <NavLink key={i.to} to={i.to} className="pl-link">{i.label}</NavLink>
          ))}
          <Disclosure
            buttonClass="pl-link pl-more" active={moreActive}
            button={<>More <ChevronDown size={16} className="pl-chev" aria-hidden="true" /></>}
          >
            {MORE.map((i) => <ItemLink key={i.to} item={i} />)}
          </Disclosure>
        </nav>

        <div className="pl-right">
          <ThemeSwitch />

          <div className="pl-account">
            <Disclosure
              label="Account menu" buttonClass="pl-avatar" align="right"
              button={initials || <User size={18} aria-hidden="true" />}
            >
              <div className="pl-who">
                <strong>{name || "Your account"}</strong>
                <span>{name ? "Student" : "Finish onboarding to add your name"}</span>
              </div>
              {ACCOUNT.map((i) => <ItemLink key={i.to} item={i} />)}
            </Disclosure>
          </div>

          <button
            ref={menuBtnRef} type="button" className="pl-icon-btn pl-burger"
            aria-label={sheetOpen ? "Close menu" : "Open menu"} aria-expanded={sheetOpen} aria-controls="pl-sheet"
            onClick={() => setSheetOpen((o) => !o)}
          >
            {sheetOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {sheetOpen && (
        <div id="pl-sheet" className="pl-sheet">
          <nav aria-label="Mobile">
            <h2>Main</h2>
            {PRIMARY.map((i) => <ItemLink key={i.to} item={i} />)}
            <h2>More</h2>
            {MORE.map((i) => <ItemLink key={i.to} item={i} />)}
            <h2>{name ? name : "Account"}</h2>
            {ACCOUNT.map((i) => <ItemLink key={i.to} item={i} />)}
          </nav>
        </div>
      )}
    </header>
  );
}

/* ───────────────────────── Layout ───────────────────────── */

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="pl">
      <a
        className="pl-skip" href="#main"
        onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}
      >
        Skip to content
      </a>
      <TopBar />
      <main id="main" className="pl-main" tabIndex={-1}>{children}</main>
    </div>
  );
}