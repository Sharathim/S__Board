import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { ToastContainer } from "../ui/Toast";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { TransitionProvider } from "../../context/TransitionContext";
import PageTransitionOverlay from "../transitions/PageTransitionOverlay";

export default function PageLayout() {
  const pageContentRef = useRef(null);
  const location = useLocation();
  const isProjectsWorkspace = location.pathname.startsWith("/projects");

  useEffect(() => {
    const currentViews = parseInt(localStorage.getItem("dpms_total_views") || "1420", 10);
    localStorage.setItem("dpms_total_views", (currentViews + 1).toString());
  }, []);

  return (
    <TransitionProvider pageContentRef={pageContentRef}>
      <div className="h-screen w-screen flex flex-col overflow-hidden bg-[var(--background)] transition-colors duration-300 relative">

        {/* Top Navbar (fixed in the flex layout flow) */}
        <TopBar />

        {/* Vertical Floating Left Navigation Capsules */}
        <Sidebar />

        {/* Main Content Area */}
        <main
          ref={pageContentRef}
          className={`flex-1 relative z-10 page-content-animated px-4 lg:pl-[266px] lg:pr-4 ${
            isProjectsWorkspace
              ? "overflow-hidden flex flex-col pb-4"
              : "overflow-y-auto pb-4"
          }`}
        >
          <div
            className={`page-content-container max-w-none w-full ${
              isProjectsWorkspace ? "flex-1 min-h-0 flex flex-col" : ""
            }`}
          >
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>

        {/* Page Transition Overlay */}
        <PageTransitionOverlay />

        <ToastContainer />
      </div>
    </TransitionProvider>
  );
}
