import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";
import ChatFab from "../components/ChatFab";

export default function StaffDashboard() {
  const { currentUser, userProfile, schoolName } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut(auth);
    navigate("/login");
  }

  return (
    <div className="dashboard-container">

      {/* ─── Sidebar ─── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>EvenHub</h1>
          <span>Staff</span>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-item active">
            <span className="nav-icon">🏠</span>
            <span>Home</span>
          </div>
          <div className="nav-item">
            <span className="nav-icon">📋</span>
            <span>Attendance</span>
          </div>
          <div className="nav-item">
            <span className="nav-icon">🍱</span>
            <span>Lunch Orders</span>
          </div>
          <div className="nav-item">
            <span className="nav-icon">🎓</span>
            <span>Students</span>
          </div>
          
        </nav>
        <div className="sidebar-footer">
          <p className="footer-email">{currentUser?.email}</p>
          <p className="footer-school">{schoolName}</p>
          <button onClick={handleSignOut}>Sign Out</button>
        </div>
      </aside>

      {/* ─── Main content ─── */}
      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h2>Welcome back 👋</h2>
            <p>{schoolName} — Staff Portal</p>
          </div>
        </div>

        <div className="module-grid">
          <div className="module-card">
            <div className="module-icon">📋</div>
            <div className="module-title">Attendance</div>
            <div className="module-desc">Mark and track student attendance</div>
            <div className="module-badge coming">Coming Soon</div>
          </div>
          <div className="module-card">
            <div className="module-icon">🍱</div>
            <div className="module-title">Lunch Orders</div>
            <div className="module-desc">Manage daily lunch selections</div>
            <div className="module-badge coming">Coming Soon</div>
          </div>
          <div className="module-card">
            <div className="module-icon">🎓</div>
            <div className="module-title">Students</div>
            <div className="module-desc">View and manage student records</div>
            <div className="module-badge coming">Coming Soon</div>
          </div>
          
        </div>
      </main>
      <ChatFab />
    </div>
  );
}