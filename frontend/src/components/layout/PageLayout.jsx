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
          className={`flex-1 relative z-10 page-content-animated ${
            isProjectsWorkspace
              ? "px-3.5 pb-3.5 lg:pt-3.5 lg:pl-[264px] lg:pr-3.5 overflow-hidden flex flex-col"
              : "px-4 pb-4 lg:pt-4 lg:pl-[266px] lg:pr-5 overflow-y-auto"
          }`}
        >
          <div
            className={
              isProjectsWorkspace
                ? "flex-1 min-h-0 w-full flex flex-col"
                : "page-content-container max-w-none w-full"
            }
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
