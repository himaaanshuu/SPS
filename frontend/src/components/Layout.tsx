import { useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,
  Compass,
  Code2,
  FileUp,
  BookOpen,
  Briefcase,
  GitFork,
  Cpu,
  BarChart3,
  CircleUserRound,
  Ellipsis,
  History,
  Settings,
  Sun,
  Moon,
  Hexagon,
} from "lucide-react";
import { useTheme } from "../theme/ThemeContext";
import "./Layout.css";

const PRIMARY_LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/predict", label: "Readiness", icon: Activity },
  { to: "/roadmap", label: "Roadmap", icon: Compass },
];

const MORE_LINKS = [
  { to: "/dsa", label: "DSA 150", icon: Code2 },
  { to: "/results-upload", label: "Result Review", icon: FileUp },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/opportunities", label: "Jobs", icon: Briefcase },
  { to: "/skill-gap", label: "Skill Gap", icon: GitFork },
  { to: "/model", label: "Model Lab", icon: Cpu },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: Settings },
];

function MoreLinks({ mobile = false }: { mobile?: boolean }) {
  const { pathname } = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const current = MORE_LINKS.some(({ to }) => to === pathname);
  const close = () => { if (menu.current) menu.current.open = false; };

  return (
    <details
      ref={menu}
      className="app-more"
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current?.open) {
          close();
          trigger.current?.focus();
        }
      }}
    >
      <summary ref={trigger} className={`${mobile ? "bnav-link" : "topnav-link"}${current ? " active" : ""}`}>
        <Ellipsis size={18} aria-hidden="true" /> <span>More</span>
      </summary>
      <ul className="app-more-list">
        {MORE_LINKS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink to={to} onClick={close}><Icon size={17} aria-hidden="true" /> {label}</NavLink>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  return (
    <button
      className={`tswitch ${theme}`}
      onClick={toggle}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title="Toggle theme"
    >
      <span className="tswitch-knob">
        {theme === "light" ? <Sun size={15} /> : <Moon size={15} />}
      </span>
      <span className="tswitch-track">{theme === "light" ? "LIGHT" : "DARK"}</span>
    </button>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="app-skip" href="#app-main">Skip to content</a>
      <header className="topbar">
        <Link className="brand" to="/" aria-label="PlacementIQ home">
          <Hexagon size={22} strokeWidth={2.4} color="var(--action)" aria-hidden="true" />
          <span>Placement<em>IQ</em></span>
        </Link>

        <nav className="topnav" aria-label="Primary navigation">
          {PRIMARY_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `topnav-link${isActive ? " active" : ""}`}
            >
              {label}
            </NavLink>
          ))}
          <MoreLinks />
        </nav>

        <div className="topbar-right">
          <ThemeSwitch />
          <Link className="avatar" to="/profile" aria-label="Profile"><CircleUserRound size={18} aria-hidden="true" /></Link>
        </div>
      </header>

      <main id="app-main" tabIndex={-1}>{children}</main>

      <nav className="bottomnav" aria-label="Primary mobile navigation">
        {PRIMARY_LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `bnav-link${isActive ? " active" : ""}`}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
        <MoreLinks mobile />
      </nav>
    </>
  );
}
