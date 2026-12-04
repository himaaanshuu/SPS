import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Briefcase,
  Code2,
  Compass,
  FileUp,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCountUp } from "../components/ui";
import "./Landing.css";

const VIDEO_SRC =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4";

type NavItem = { label: string; id?: string; to?: string };

const NAV: NavItem[] = [
  { label: "How it works", id: "how" },
  { label: "Modules", id: "modules" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Roadmap", to: "/roadmap" },
  { label: "Model lab", to: "/model" },
];

const QUESTIONS = [
  {
    t: "Where am I right now?",
    d: "Reviews your marks, semester-by-semester GPA trend and coding-platform activity.",
  },
  {
    t: "How placement-ready am I?",
    d: "Gives a readiness score out of 100 and a neural-network placement probability.",
  },
  {
    t: "What is holding me back?",
    d: "Fuzzy rules point to the exact gap: DSA, projects, aptitude or communication.",
  },
  {
    t: "What should I do from today until placements?",
    d: "Builds a week-by-week plan that adapts to the number of days you have left.",
  },
];

const MODULES: { icon: LucideIcon; title: string; desc: string; to: string }[] = [
  { icon: Compass, title: "Adaptive roadmap", desc: "A preparation plan reshaped for 180, 90, 30 or 7 days before placement drives.", to: "/roadmap" },
  { icon: Code2, title: "150-problem DSA curriculum", desc: "16 core topics with weak-area detection and direct LeetCode links.", to: "/dsa" },
  { icon: FileUp, title: "Result review demo", desc: "Preview sample result data and edit its values; document OCR is not yet implemented.", to: "/results-upload" },
  { icon: BookOpen, title: "Learning resources", desc: "Docs, courses and tutorials matched to your skill gaps.", to: "/resources" },
  { icon: Briefcase, title: "Internship matches", desc: "Openings ranked by how well they fit your target role and skills.", to: "/opportunities" },
  { icon: BrainCircuit, title: "Model lab", desc: "See the network layout, fuzzy membership curves, fired rules and baseline comparison.", to: "/model" },
];

const SIGNALS = [
  { k: "Academic", v: 88 },
  { k: "Technical", v: 76 },
  { k: "Aptitude", v: 84 },
  { k: "Communication", v: 71 },
  { k: "Experience", v: 79 },
];

const bandFor = (score: number) =>
  score >= 80 ? "Very high" : score >= 60 ? "High" : score >= 40 ? "Moderate" : "Low";

function LogoMark() {
  // Three rising bars: a readiness meter in miniature.
  return (
    <svg className="lp-logo-mark" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
      <rect width="30" height="30" rx="9" fill="#ff6b5b" />
      <rect x="7" y="16" width="4" height="7" rx="1.5" fill="#14213d" />
      <rect x="13" y="11" width="4" height="12" rx="1.5" fill="#14213d" />
      <rect x="19" y="6" width="4" height="17" rx="1.5" fill="#14213d" />
    </svg>
  );
}

function Meter({ value, label, slim = false }: { value: number; label: string; slim?: boolean }) {
  return (
    <div
      className={`lp-meter${slim ? " lp-meter-slim" : ""}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
    >
      <i style={{ width: `${value}%` }} />
    </div>
  );
}

function HeroConsole() {
  const PROBABILITY = 84.7;
  const READINESS = 82;
  const prob = useCountUp(PROBABILITY, 1400);
  const ready = useCountUp(READINESS, 1400);

  return (
    <section className="lp-console" aria-label="Example PlacementIQ prediction">
      <div className="lp-console-top">
        <span>Neuro-fuzzy prediction</span>
        <span className="lp-chip">
          <i aria-hidden="true" />
          Sample student profile
        </span>
      </div>

      <div className="lp-console-body">
        <div className="lp-console-col">
          <div className="lp-label">Placement probability</div>
          <div className="lp-metric" aria-label={`${PROBABILITY} percent`}>
            {prob.toFixed(1)}
            <small>%</small>
          </div>
          <div className="lp-trend">Up 3.2 points on academic momentum</div>
          <p className="lp-topology">
            Network: 15 inputs, then dense layers of 32 (ReLU), 16 and 8, ending in one sigmoid output.
          </p>
        </div>

        <div className="lp-console-col">
          <div className="lp-label">Readiness index</div>
          <div className="lp-metric lp-metric-md">
            {ready.toFixed(0)} <small>/ 100 · {bandFor(READINESS)}</small>
          </div>
          <Meter value={READINESS} label="Readiness index" />

          <div className="lp-label" style={{ marginTop: 20 }}>Signal strengths</div>
          <div className="lp-signals">
            {SIGNALS.map((s) => (
              <div key={s.k} className="lp-signal">
                <span>{s.k}</span>
                <Meter value={s.v} label={`${s.k} signal`} slim />
                <b>{s.v}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lp-console-foot">
        <span className="lp-rule">R1: CGPA high AND DSA strong AND projects strong → very high (μ = 0.81)</span>
        <span>Rule fired</span>
      </div>
    </section>
  );
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Respect reduced-motion: no background video, instant scrolling.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Floating bar turns solid once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the nav item for the section currently in view.
  useEffect(() => {
    const ids = NAV.flatMap((n) => (n.id ? [n.id] : []));
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!els.length || !("IntersectionObserver" in window)) return;
    const visible = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
        setActiveId(ids.find((id) => visible.has(id)) ?? null);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mobile menu: Escape and outside-click close it, page scroll is locked, and it closes on wider screens.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const mq = window.matchMedia("(min-width: 880px)");
    const onWide = () => mq.matches && setMenuOpen(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    mq.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      mq.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  const renderNavLink = (item: NavItem) =>
    item.to ? (
      <Link key={item.label} to={item.to} className="lp-nav-link" onClick={() => setMenuOpen(false)}>
        {item.label}
      </Link>
    ) : (
      <a
        key={item.label}
        href={`#${item.id}`}
        className="lp-nav-link"
        aria-current={activeId === item.id ? "true" : undefined}
        onClick={(e) => {
          e.preventDefault();
          setMenuOpen(false);
          if (item.id) scrollToId(item.id);
        }}
      >
        {item.label}
      </a>
    );

  return (
    <div className="lp">
      <a className="lp-skip" href="#main" onClick={(e) => { e.preventDefault(); scrollToId("main"); }}>
        Skip to content
      </a>

      <header ref={headerRef} className="lp-header lp-dark" data-solid={scrolled || menuOpen}>
        <div className="lp-wrap">
          <div className="lp-bar">
            <Link to="/" className="lp-logo" aria-label="PlacementIQ home">
              <LogoMark />
              <span>PlacementIQ</span>
            </Link>

            <nav className="lp-nav" aria-label="Main">
              {NAV.map(renderNavLink)}
            </nav>

            <div className="lp-bar-actions">
              <Link to="/onboarding" className="lp-btn lp-btn-primary lp-btn-sm lp-header-cta">
                Get started
              </Link>
              <button
                ref={menuBtnRef}
                type="button"
                className="lp-menu-btn"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="lp-menu"
                onClick={() => setMenuOpen((o) => !o)}
              >
                {menuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div id="lp-menu" className="lp-menu-panel">
              <nav aria-label="Mobile">{NAV.map(renderNavLink)}</nav>
              <Link to="/onboarding" className="lp-btn lp-btn-primary" onClick={() => setMenuOpen(false)}>
                Get started
              </Link>
            </div>
          )}
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        {/* Hero */}
        <section className="lp-hero lp-dark" aria-labelledby="hero-title">
          {!reduceMotion && !videoFailed && (
            <video
              className="lp-hero-video"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              src={VIDEO_SRC}
              onError={() => setVideoFailed(true)}
            />
          )}

          <div className="lp-wrap lp-hero-grid">
            <div className="lp-rise">
              <h1 id="hero-title" className="lp-h1">
                Know how ready you are for placements, and what to do next.
              </h1>
              <p className="lp-lead">
                PlacementIQ scores your academics, coding practice and aptitude, finds the exact gaps holding you
                back, and builds a plan around the days you have left.
              </p>
              <div className="lp-hero-actions">
                <Link to="/onboarding" className="lp-btn lp-btn-primary">
                  Build my readiness profile <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <button type="button" className="lp-btn lp-btn-outline-dark" onClick={() => scrollToId("how")}>
                  See how it works
                </button>
              </div>
              <p className="lp-hero-note">Takes about five minutes. No marksheet needed to start.</p>
            </div>

            <div className="lp-rise lp-rise-late">
              <HeroConsole />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="lp-section" aria-labelledby="how-title">
          <div className="lp-wrap lp-how">
            <div className="lp-how-intro">
              <h2 id="how-title" className="lp-h2">Four questions, answered with your own data</h2>
              <p className="lp-copy">
                Built as a B.Tech soft-computing project, PlacementIQ combines Mamdani fuzzy logic, an artificial
                neural network and a time-aware roadmap, so you get explanations and actions, not just a percentage.
              </p>
              <div className="lp-how-actions">
                <Link to="/onboarding" className="lp-btn lp-btn-primary">
                  Build my readiness profile <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link to="/model" className="lp-btn lp-btn-outline">
                  Explore the model
                </Link>
              </div>
            </div>

            <ol className="lp-steps">
              {QUESTIONS.map((q, i) => (
                <li key={q.t} className="lp-step">
                  <span className="lp-step-num" aria-hidden="true">{i + 1}</span>
                  <div>
                    <h3>{q.t}</h3>
                    <p>{q.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Modules */}
        <section id="modules" className="lp-section lp-section-alt" aria-labelledby="modules-title">
          <div className="lp-wrap">
            <h2 id="modules-title" className="lp-h2">Everything you need to prepare, in one place</h2>
            <ul className="lp-modules">
              {MODULES.map(({ icon: Icon, title, desc, to }) => (
                <li key={title} style={{ display: "flex" }}>
                  <Link to={to} className="lp-module" style={{ width: "100%" }}>
                    <span className="lp-module-icon"><Icon size={22} aria-hidden="true" /></span>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                    <span className="lp-module-go">
                      Open <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="lp-cta lp-dark" aria-labelledby="cta-title">
          <div className="lp-wrap">
            <h2 id="cta-title" className="lp-h2">Find out where you stand today</h2>
            <p className="lp-copy">Answer a few questions and get your readiness score, your gaps and a plan.</p>
            <Link to="/onboarding" className="lp-btn lp-btn-primary">
              Build my readiness profile <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="lp-foot">
        <div className="lp-wrap">
          <span>PlacementIQ: adaptive student placement readiness system</span>
          <span>B.Tech Soft Computing project, Dept. of CSE, 2026</span>
        </div>
      </footer>
    </div>
  );
}