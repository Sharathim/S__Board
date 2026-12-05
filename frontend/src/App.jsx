import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { SessionLoader } from "./components/ui/SessionLoader";
import PageLayout from "./components/layout/PageLayout";
import PublicLayout from "./components/layout/PublicLayout";
// Landing page kept in codebase; disabled so users go straight to Login
// import HomePage from "./pages/public/HomePage";
import LoginPage from "./pages/public/LoginPage";
import AboutPage from "./pages/public/AboutPage";
import FeaturesPage from "./pages/public/FeaturesPage";
import ContactPage from "./pages/public/ContactPage";
import FacultyOnboarding from "./pages/auth/FacultyOnboarding";
import StudentOnboarding from "./pages/auth/StudentOnboarding";
import DashboardPage from "./pages/dashboard/DashboardPage";
import FacultyPage from "./pages/faculty/FacultyPage";
import ClassesPage from "./pages/classes/ClassesPage";
import ClassDetailPage from "./pages/classes/ClassDetailPage";
import ForumPage from "./pages/forum/ForumPage";
import ForumPostDetailPage from "./pages/forum/ForumPostDetailPage";
import ProjectsPage from "./pages/projects/ProjectsPage";
import ProjectDetailPage from "./pages/projects/ProjectDetailPage";
import ProjectWorkflowPage from "./pages/projects/ProjectWorkflowPage";
import UpdatesPage from "./pages/updates/UpdatesPage";
import NotificationsPage from "./pages/notifications/NotificationsPage";
import SettingsPage from "./pages/settings/SettingsPage";
import ApiAdminPage from "./pages/apiadmin/ApiAdminPage";
import FacultyNotesPage from "./pages/notes/FacultyNotesPage";
import SemesterNotesPage from "./pages/notes/SemesterNotesPage";
import PlacementPage from "./pages/placement/PlacementPage";

import NotFoundPage from "./pages/public/NotFoundPage";

function PublicRoute({ children }) {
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
  return children;
}

function ProtectedRoute({ children }) {
  const { user, loading, onboardingData } = useAuth();
  if (loading) return <SessionLoader />;
  if (onboardingData) {
    if (onboardingData.invite_type === "faculty") return <Navigate to="/onboard/faculty" />;
    if (onboardingData.invite_type === "student") return <Navigate to="/onboard/student" />;
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page disabled — redirect root straight to Login (HomePage kept in codebase) */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route element={<PublicLayout />}>
          {/* <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} /> */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* Login page — standalone (no navbar) */}
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />

        {/* API Admin portal for Claude Code notes management */}
        <Route path="/apiadmin" element={<ApiAdminPage />} />

        <Route path="/onboard/faculty" element={<FacultyOnboarding />} />
        <Route path="/onboard/student" element={<StudentOnboarding />} />
        <Route element={<ProtectedRoute><PageLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/faculty" element={<FacultyPage />} />
          <Route path="/classes" element={<ClassesPage />} />
          <Route path="/classes/:className" element={<ClassDetailPage />} />
          <Route path="/forum" element={<Navigate to="/" replace />} />
          <Route path="/forum/post/:id" element={<Navigate to="/" replace />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/updates" element={<UpdatesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/notes" element={<FacultyNotesPage />} />
          <Route path="/notes/:yearKey/:semester" element={<SemesterNotesPage />} />
          <Route path="/placement" element={<PlacementPage />} />
        </Route>

        {/* Full-page workflow canvas routes — no sidebar/topbar */}
        <Route path="/projects/new" element={<ProtectedRoute><ProjectWorkflowPage /></ProtectedRoute>} />
        <Route path="/projects/:id/workflow" element={<ProtectedRoute><ProjectWorkflowPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
