import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { DeveloperModeBar } from "./DeveloperModeBar";
import { ToastContainer } from "../ui/Toast";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { TransitionProvider } from "../../context/TransitionContext";
import PageTransitionOverlay from "../transitions/PageTransitionOverlay";
import { useAuth } from "../../context/AuthContext";

export default function PageLayout() {
  const { isDeveloper } = useAuth();
  const pageContentRef = useRef(null);
  const location = useLocation();
  const isProjectsWorkspace = location.pathname.startsWith("/projects");
  const isUpdatesWorkspace =
    location.pathname === "/updates" || location.pathname.startsWith("/updates/");
  const isDashboard = location.pathname === "/dashboard";
  const isNotes = location.pathname === "/notes" || location.pathname.startsWith("/notes/");

  useEffect(() => {
    const currentViews = parseInt(localStorage.getItem("dpms_total_views") || "1420", 10);
    localStorage.setItem("dpms_total_views", (currentViews + 1).toString());
  }, []);

  const needsDevTopPadding = isDeveloper && !isProjectsWorkspace && !isUpdatesWorkspace && !isDashboard && !isNotes;

  return (
    <TransitionProvider pageContentRef={pageContentRef}>
      <div className="h-screen w-screen flex flex-col overflow-hidden bg-[var(--background)] transition-colors duration-300 relative">

        {/* Developer Mode Top Switcher Bar (ashok.j2346@gmail.com ONLY) */}
        {isDeveloper && <DeveloperModeBar />}

        <div className="flex-1 min-h-0 w-full flex flex-col relative overflow-hidden">
          {/* Top Navbar (hidden for Developer Mode since DeveloperModeBar owns the top header) */}
          {!isDeveloper && <TopBar />}

          {/* Vertical Floating Left Navigation Capsules */}
          <Sidebar />

          {/* Main Content Area */}
          <main
            ref={pageContentRef}
            className={`flex-1 relative z-10 page-content-animated ${
              isProjectsWorkspace
                ? "px-3.5 pb-3.5 lg:pt-3.5 lg:pl-[264px] lg:pr-3.5 overflow-hidden flex flex-col"
                : isUpdatesWorkspace
                  ? "px-4 pb-4 lg:pb-2 lg:pl-[266px] lg:pr-5 overflow-y-auto lg:overflow-hidden lg:flex lg:flex-col"
                  : `px-4 pb-4 lg:pl-[266px] lg:pr-4 overflow-y-auto ${needsDevTopPadding ? "pt-5" : ""}`
            }`}
          >
            <div
              className={
                isProjectsWorkspace
                  ? "flex-1 min-h-0 w-full flex flex-col"
                  : isUpdatesWorkspace
                    ? "w-full max-w-[1480px] mx-auto px-0 sm:px-2 lg:px-4 lg:flex-1 lg:min-h-0 lg:flex lg:flex-col"
                    : "page-content-container max-w-none w-full"
              }
            >
              <ErrorBoundary>
                <Outlet />
              </ErrorBoundary>
            </div>
          </main>
        </div>

        {/* Page Transition Overlay */}
        <PageTransitionOverlay />

        <ToastContainer />
      </div>
    </TransitionProvider>
  );
}
