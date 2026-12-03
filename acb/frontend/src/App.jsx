import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import { PageLoader } from "@/components/common";
import Auth from "@/pages/Auth";
import Landing from "@/pages/Landing";

// Role pages are loaded on demand so visitors to the landing/login pages don't download charts and dashboards.
const StudentDashboard = lazy(() => import("@/pages/student/Dashboard"));
const NewClaim = lazy(() => import("@/pages/student/NewClaim"));
const MyClaims = lazy(() => import("@/pages/student/MyClaims"));
const Transfer = lazy(() => import("@/pages/student/Transfer"));
const InstitutionDashboard = lazy(() => import("@/pages/institution/Dashboard"));
const SubmitCredits = lazy(() => import("@/pages/institution/SubmitCredits"));
const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"));
const Verification = lazy(() => import("@/pages/admin/Verification"));
const Reports = lazy(() => import("@/pages/admin/Reports"));

function Guard({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10"><PageLoader /></div>;
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <Auth />} />
      <Route element={<Guard><Layout /></Guard>}>
        <Route path="/student" element={<Guard role="student"><StudentDashboard /></Guard>} />
        <Route path="/student/claim" element={<Guard role="student"><NewClaim /></Guard>} />
        <Route path="/student/claims" element={<Guard role="student"><MyClaims /></Guard>} />
        <Route path="/student/transfer" element={<Guard role="student"><Transfer /></Guard>} />
        <Route path="/institution" element={<Guard role="institution"><InstitutionDashboard /></Guard>} />
        <Route path="/institution/submit" element={<Guard role="institution"><SubmitCredits /></Guard>} />
        <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
        <Route path="/admin/verify" element={<Guard role="admin"><Verification /></Guard>} />
        <Route path="/admin/reports" element={<Guard role="admin"><Reports /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
