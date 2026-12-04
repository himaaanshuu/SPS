import { NavLink, useLocation, useNavigate } from "react-router-dom";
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
  Sun,
  Moon,
  Hexagon,
} from "lucide-react";
import { useTheme } from "../theme/ThemeContext";
import "./Layout.css";

const PRIMARY_LINKS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/predict", label: "Predict", icon: Activity },
  { to: "/roadmap", label: "Roadmap", icon: Compass },
  { to: "/dsa", label: "DSA 150", icon: Code2 },
  { to: "/results-upload", label: "Result Review", icon: FileUp },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/opportunities", label: "Jobs", icon: Briefcase },
  { to: "/skill-gap", label: "Skill Gap", icon: GitFork },
  { to: "/model", label: "Model Lab", icon: Cpu },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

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
  const loc = useLocation();
  const nav = useNavigate();
  const hideChrome = loc.pathname === "/";
  if (hideChrome) return <>{children}</>;

  return (
    <>
      <header className="topbar">
        <button className="brand" onClick={() => nav("/")} aria-label="PlacementIQ home">
          <Hexagon size={22} strokeWidth={2.4} color="var(--action)" />
          <span>Placement<em>IQ</em></span>
          <span className="brand-tag mono">NEURO-FUZZY</span>
        </button>

        <nav className="topnav">
          {PRIMARY_LINKS.slice(0, 7).map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `topnav-link${isActive ? " active" : ""}`}
            >
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/model"
            className={({ isActive }) => `topnav-link${isActive ? " active" : ""}`}
          >
            Model Lab
          </NavLink>
        </nav>

        <div className="topbar-right">
          <ThemeSwitch />
          <button className="avatar" onClick={() => nav("/profile")} aria-label="Profile">
            AS
          </button>
        </div>
      </header>

      <main>{children}</main>

      <nav className="bottomnav" aria-label="Primary mobile navigation">
        {PRIMARY_LINKS.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `bnav-link${isActive ? " active" : ""}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
        <NavLink
          to="/model"
          className={({ isActive }) => `bnav-link${isActive ? " active" : ""}`}
        >
          <Cpu size={18} />
          <span>Model</span>
        </NavLink>
      </nav>
    </>
  );
}
