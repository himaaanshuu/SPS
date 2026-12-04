import { Component, lazy, Suspense, useEffect, type ErrorInfo, type ReactNode } from "react";
import { BrowserRouter, Link, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { ThemeProvider } from "./theme/ThemeContext";
import Layout from "./components/Layout";
import Landing from "./pages/Landing"; // eager: it is the first thing people see

// Everything else loads on demand, so the landing page stays fast.
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Predict = lazy(() => import("./pages/Predict"));
const Roadmap = lazy(() => import("./pages/Roadmap"));
const DsaCurriculum = lazy(() => import("./pages/DsaCurriculum"));
const ResultUpload = lazy(() => import("./pages/ResultUpload"));
const Resources = lazy(() => import("./pages/Resources"));
const Opportunities = lazy(() => import("./pages/Opportunities"));
const Profile = lazy(() => import("./pages/Profile"));
const Analytics = lazy(() => import("./pages/Analytics"));
const SkillGap = lazy(() => import("./pages/SkillGap"));
const Model = lazy(() => import("./pages/Model"));
const History = lazy(() => import("./pages/History"));
const Settings = lazy(() => import("./pages/Settings"));
const Admin = lazy(() => import("./pages/Admin"));

/** Scroll to top on navigation, but leave #hash links alone. */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0 });
  }, [pathname, hash]);
  return null;
}

function PageLoader() {
  return (
    <div role="status" aria-live="polite" style={{ padding: "96px 24px", textAlign: "center", opacity: 0.7 }}>
      Loading…
    </div>
  );
}

function MessagePage({ title, body }: { title: string; body: string }) {
  return (
    <div style={{ padding: "96px 24px", textAlign: "center" }}>
      <h1 style={{ margin: 0, fontSize: "2rem" }}>{title}</h1>
      <p style={{ margin: "12px 0 24px", opacity: 0.75 }}>{body}</p>
      <Link to="/">Back to home</Link>
    </div>
  );
}

/** Stops one broken page from blanking the whole app. */
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page crashed:", error, info.componentStack);
  }
  render() {
    return this.state.failed ? (
      <MessagePage title="Something went wrong" body="Reload the page, or go back home and try again." />
    ) : (
      this.props.children
    );
  }
}

/** App pages share the layout. The landing page has its own header, so it sits outside. */
function AppShell() {
  const { pathname } = useLocation();
  return (
    <>
      <Layout>
        {/* key resets the error boundary when the route changes */}
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </Layout>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route element={<AppShell />}>
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/dsa" element={<DsaCurriculum />} />
            <Route path="/results-upload" element={<ResultUpload />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/skill-gap" element={<SkillGap />} />
            <Route path="/model" element={<Model />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<Admin />} />
            <Route
              path="*"
              element={<MessagePage title="Page not found" body="That address doesn’t exist in PlacementIQ." />}
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}