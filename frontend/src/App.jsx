import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext.jsx";

import PublicLayout from "./layouts/PublicLayout.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";

import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Careers from "./pages/Careers.jsx";
import JobDetails from "./pages/JobDetails.jsx";
import Departments from "./pages/Departments.jsx";
import Benefits from "./pages/Benefits.jsx";
import Contact from "./pages/Contact.jsx";
import Privacy from "./pages/Privacy.jsx";
import Terms from "./pages/Terms.jsx";
import Apply from "./pages/Apply.jsx";
import NotFound from "./pages/NotFound.jsx";

import Login from "./dashboard/Login.jsx";
import DashboardOverview from "./dashboard/DashboardOverview.jsx";
import Candidates from "./dashboard/Candidates.jsx";
import CandidateProfile from "./dashboard/CandidateProfile.jsx";
import JobsManage from "./dashboard/JobsManage.jsx";
import DepartmentsManage from "./dashboard/DepartmentsManage.jsx";
import Recruiters from "./dashboard/Recruiters.jsx";
import Interviews from "./dashboard/Interviews.jsx";
import Reports from "./dashboard/Reports.jsx";
import Analytics from "./dashboard/Analytics.jsx";
import Notifications from "./dashboard/Notifications.jsx";
import RMSIntegration from "./dashboard/RMSIntegration.jsx";
import CompanySettings from "./dashboard/CompanySettings.jsx";

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );
  }
  if (!user) return <Navigate to="/dashboard/login" replace />;
  if (user.role === "interviewer") return <Navigate to="/dashboard/interviews" replace />;
  return children;
}

function RequireInterviewer({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/dashboard/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/jobs/:slug" element={<JobDetails />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/benefits" element={<Benefits />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/apply" element={<Apply />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Auth */}
      <Route path="/dashboard/login" element={<Login />} />

      {/* Dashboard */}
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardOverview />} />
        <Route path="candidates" element={<Candidates />} />
        <Route path="candidates/:id" element={<CandidateProfile />} />
        <Route path="jobs" element={<JobsManage />} />
        <Route path="departments" element={<DepartmentsManage />} />
        <Route path="recruiters" element={<Recruiters />} />
        <Route path="interviews" element={<Interviews />} />
        <Route path="reports" element={<Reports />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="integrations" element={<RMSIntegration />} />
        <Route path="settings" element={<CompanySettings />} />
      </Route>

      <Route
        path="/dashboard/interviews"
        element={
          <RequireInterviewer>
            <DashboardLayout />
          </RequireInterviewer>
        }
      >
        <Route index element={<Interviews />} />
      </Route>
    </Routes>
  );
}
