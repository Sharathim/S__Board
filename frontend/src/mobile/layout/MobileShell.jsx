import { useEffect, useRef, useCallback } from "react";
import { Outlet, useLocation } from "react-router-dom";
import MobileTopBar from "./MobileTopBar";
import BottomTabBar from "./BottomTabBar";
import MobileDeveloperBar from "../components/MobileDeveloperBar";
import { ToastContainer } from "../../components/ui/Toast";
import { ErrorBoundary } from "../../components/ui/ErrorBoundary";
import { TransitionProvider } from "../../context/TransitionContext";
import PageTransitionOverlay from "../../components/transitions/PageTransitionOverlay";
import PullToRefresh from "../components/PullToRefresh";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../context/AuthContext";

/**
 * Authenticated mobile shell: top app bar + scrollable content + bottom tab bar.
 */
export default function MobileShell() {
  const { isDeveloper } = useAuth();
  const pageContentRef = useRef(null);
  const queryClient = useQueryClient();
  const location = useLocation();

  useEffect(() => {
    if (pageContentRef.current) {
      pageContentRef.current.scrollTop = 0;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    const currentViews = parseInt(localStorage.getItem("dpms_total_views") || "1420", 10);
    localStorage.setItem("dpms_total_views", (currentViews + 1).toString());
  }, []);

  const handleRefresh = useCallback(async () => {
    // Invalidate all active queries — each page's useQuery hooks will refetch
    await queryClient.invalidateQueries();
    // Small delay to let spinners show
    await new Promise((r) => setTimeout(r, 400));
  }, [queryClient]);

  const isProjectChatRoom = /^\/projects\/\d+$/.test(location.pathname);

  return (
    <TransitionProvider pageContentRef={pageContentRef}>
      <div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-[#F4F7F0] transition-colors duration-300 relative">
        {!isProjectChatRoom && <MobileTopBar />}
        {isProjectChatRoom && isDeveloper && <MobileDeveloperBar variant="strip" />}

        {/* Page content — inner scrollable (fullscreen without pull-to-refresh inside active chat room) */}
        {isProjectChatRoom ? (
          <main ref={pageContentRef} className="flex-1 min-h-0 w-full relative z-10 overflow-hidden">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </main>
        ) : (
          <main
            ref={pageContentRef}
            className="flex-1 overflow-y-auto w-full mobile-page-enter page-content-animated relative z-10 mobile-hide-scrollbar overscroll-y-contain pb-[calc(64px+env(safe-area-inset-bottom,0px))]"
          >
            <div className="w-full px-4 pt-4 pb-6">
              <PullToRefresh onRefresh={handleRefresh}>
                <ErrorBoundary>
                  <Outlet />
                </ErrorBoundary>
              </PullToRefresh>
            </div>
          </main>
        )}

        {!isProjectChatRoom && <BottomTabBar />}

        {/* Page Transition Overlay */}
        <PageTransitionOverlay />

        <ToastContainer />
      </div>
    </TransitionProvider>
  );
}
