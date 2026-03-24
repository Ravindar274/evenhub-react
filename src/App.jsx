import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Pending from "./pages/Pending";
import Rejected from "./pages/Rejected";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import SchoolAdminDashboard from "./pages/SchoolAdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import ParentDashboard from "./pages/ParentDashboard";
import MyChildren from "./pages/MyChildren";


function ProtectedRoute({ children }) {
  const { currentUser, userProfile } = useAuth();

  if (!currentUser) return <Navigate to="/login" />;
  if (!userProfile) return <Navigate to="/login" />;
  if (userProfile.status === "pending") return <Navigate to="/pending" />;
  if (userProfile.status === "rejected") return <Navigate to="/rejected" />;

  return children;
}

function RootRedirect() {
  const { currentUser, userProfile } = useAuth();

  if (!currentUser || !userProfile) return <Navigate to="/login" />;
  if (userProfile.status === "pending") return <Navigate to="/pending" />;
  if (userProfile.status === "rejected") return <Navigate to="/rejected" />;

  return <Navigate to="/dashboard" />;
}

function DashboardRouter() {
  const { userProfile } = useAuth();

  if (!userProfile) return null;
  if (userProfile.status !== "approved") return <Navigate to="/pending" />;

  if (userProfile.role === "superadmin") return <SuperAdminDashboard />;
  if (userProfile.role === "schooladmin") return <SchoolAdminDashboard />;
  if (userProfile.role === "staff") return <StaffDashboard />;
  if (userProfile.role === "parent") return <ParentDashboard />;

  return <div>Unknown role: {userProfile.role}</div>;
}

export default function App() {
  const { currentUser } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      <Route
        path="/login"
        element={currentUser ? <RootRedirect /> : <Login />}
      />
      <Route
        path="/register"
        element={currentUser ? <RootRedirect /> : <Register />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRouter />
          </ProtectedRoute>
        }
      />

      <Route
      path="/my-children"
      element={
        <ProtectedRoute>
          <MyChildren />
        </ProtectedRoute>
      }
    />

      <Route path="/pending" element={<Pending />} />
      <Route path="/rejected" element={<Rejected />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}