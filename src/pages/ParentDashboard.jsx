import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";
import ChatFab from "../components/ChatFab";


export default function ParentDashboard() {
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
          <span>Parent</span>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-item active">
            <span className="nav-icon">🏠</span>
            <span>Home</span>
          </div>
          <div className="nav-item">
            <span className="nav-icon">🍱</span>
            <span>Lunch Orders</span>
          </div>
          <div className="nav-item">
            <span className="nav-icon">📋</span>
            <span>Attendance</span>
          </div>
          <div className="nav-item">
            <span className="nav-icon">🎓</span>
            <span>My Children</span>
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
            <p>{schoolName} — Parent Portal</p>
          </div>
        </div>

        <div className="module-grid">
          <div className="module-card">
            <div className="module-icon">🍱</div>
            <div className="module-title">Lunch Orders</div>
            <div className="module-desc">Order and manage your child's lunch</div>
            <div className="module-badge coming">Coming Soon</div>
          </div>
          <div className="module-card">
            <div className="module-icon">📋</div>
            <div className="module-title">Attendance</div>
            <div className="module-desc">Track your child's attendance</div>
            <div className="module-badge coming">Coming Soon</div>
          </div>
          <div className="module-card" onClick={() => navigate("/my-children")}>
            <div className="module-icon">🎓</div>
            <div className="module-title">My Children</div>
            <div className="module-desc">View and manage your children's profiles</div>
            <div className="module-badge ready">Ready</div>
            </div>
          
        </div>
      </main>
      <ChatFab />
    </div>
  );
}