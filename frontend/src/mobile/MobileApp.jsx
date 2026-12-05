import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { SessionLoader } from "../components/ui/SessionLoader";

// Layouts
import MobileShell from "./layout/MobileShell";
import MobilePublicShell from "./layout/MobilePublicShell";

// Mobile Specific Public Pages
// Landing page kept in codebase; disabled so users go straight to Login
// import MobileHomePage from "./pages/public/MobileHomePage";
import MobileLoginPage from "./pages/public/MobileLoginPage";
import AboutPage from "../pages/public/AboutPage";
import FeaturesPage from "../pages/public/FeaturesPage";
import ContactPage from "../pages/public/ContactPage";

// Onboarding Pages
import MobileFacultyOnboarding from "./pages/onboarding/MobileFacultyOnboarding";
import MobileStudentOnboarding from "./pages/onboarding/MobileStudentOnboarding";

// Authenticated Pages
import MobileDashboardPage from "./pages/dashboard/MobileDashboardPage";
import MobileFacultyPage from "./pages/faculty/MobileFacultyPage";
import MobileClassesPage from "./pages/classes/MobileClassesPage";
import MobileClassDetailPage from "./pages/classes/MobileClassDetailPage";
import MobileForumPage from "./pages/forum/MobileForumPage";
import MobileProjectsPage from "./pages/projects/MobileProjectsPage";
import MobileProjectDetailPage from "./pages/projects/MobileProjectDetailPage";
import MobileUpdatesPage from "./pages/updates/MobileUpdatesPage";
import MobileNotificationsPage from "./pages/notifications/MobileNotificationsPage";
import MobileSettingsPage from "./pages/settings/MobileSettingsPage";
import MobileFacultyNotesPage from "./pages/notes/MobileFacultyNotesPage";
import MobileSemesterNotesPage from "./pages/notes/MobileSemesterNotesPage";
import MobilePlacementPage from "./pages/placement/MobilePlacementPage";
import ProjectWorkflowPage from "../pages/projects/ProjectWorkflowPage";
import ApiAdminPage from "../pages/apiadmin/ApiAdminPage";

// Stylesheet
import "./mobile.css";

function MobilePublicRoute() {
  const { user, loading, onboardingData } = useAuth();
  if (loading) return <SessionLoader />;
  if (onboardingData) {
    if (onboardingData.invite_type === "faculty") return <Navigate to="/onboard/faculty" replace />;
    if (onboardingData.invite_type === "student") return <Navigate to="/onboard/student" replace />;
  }
  if (user) {
    const dest = user.role === "HOD" ? "/dashboard" : user.role === "FACULTY" ? "/faculty" : "/classes";
    return <Navigate to={dest} replace />;
  }
  return <MobilePublicShell />;
}

function MobileProtectedRoute({ children }) {
  const { user, loading, onboardingData } = useAuth();
  if (loading) return <SessionLoader />;
  if (onboardingData) {
    if (onboardingData.invite_type === "faculty") return <Navigate to="/onboard/faculty" replace />;
    if (onboardingData.invite_type === "student") return <Navigate to="/onboard/student" replace />;
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function MobileApp() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page disabled — redirect root straight to mobile Login (MobileHomePage kept in codebase) */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        {/* <Route element={<MobilePublicRoute />}>
          <Route path="/" element={<MobileHomePage />} />
        </Route> */}
        
        {/* Dedicated Mobile Login Page */}
        <Route path="/login" element={<MobileLoginPage />} />

        {/* API Admin portal for Claude Code notes management */}
        <Route path="/apiadmin" element={<ApiAdminPage />} />
        
        {/* Public pages, no auth redirect */}
        <Route element={<MobilePublicShell />}>
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        <Route path="/onboard/faculty" element={<MobileFacultyOnboarding />} />
        <Route path="/onboard/student" element={<MobileStudentOnboarding />} />

        <Route element={<MobileProtectedRoute><MobileShell /></MobileProtectedRoute>}>
          <Route path="/dashboard" element={<MobileDashboardPage />} />
          <Route path="/faculty" element={<MobileFacultyPage />} />
          <Route path="/classes" element={<MobileClassesPage />} />
          <Route path="/classes/:className" element={<MobileClassDetailPage />} />
          <Route path="/forum" element={<Navigate to="/" replace />} />
          <Route path="/projects" element={<MobileProjectsPage />} />
          <Route path="/projects/:id" element={<MobileProjectDetailPage />} />
          <Route path="/updates" element={<MobileUpdatesPage />} />
          <Route path="/notifications" element={<MobileNotificationsPage />} />
          <Route path="/settings" element={<MobileSettingsPage />} />
          <Route path="/notes" element={<MobileFacultyNotesPage />} />
          <Route path="/notes/:yearKey/:semester" element={<MobileSemesterNotesPage />} />
          <Route path="/placement" element={<MobilePlacementPage />} />
        </Route>

        {/* Standalone full-screen routes — no MobileShell tab bar */}
        <Route path="/projects/new" element={<MobileProtectedRoute><ProjectWorkflowPage /></MobileProtectedRoute>} />
        <Route path="/projects/:id/workflow" element={<MobileProtectedRoute><ProjectWorkflowPage /></MobileProtectedRoute>} />

        {/* Catch-all redirects to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
