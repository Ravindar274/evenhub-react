import { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { getPendingUsers, approveUser, rejectUser, getSchools } from "../services/api";
import "../styles/dashboard.css";

export default function SuperAdminDashboard() {
  const { currentUser } = useAuth();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState(null);
  const [schools, setSchools] = useState({});

  useEffect(() => {
    fetchPending();
  }, []);

  async function fetchPending() {
  setLoading(true);
  try {
    const [usersRes, schoolsRes] = await Promise.all([
      getPendingUsers("superadmin", "ALL"),
      getSchools(),
    ]);
    setPendingUsers(usersRes.users || []);

    // Build a map: { SCH001: "Test School", SCH002: "..." }
    const schoolMap = {};
    (schoolsRes.schools || []).forEach((s) => {
      schoolMap[s.school_id] = s.name;
    });
    setSchools(schoolMap);
  } catch {
    showMessage("Failed to load pending users.", "error");
  } finally {
    setLoading(false);
  }
}

  async function handleApprove(uid) {
    setActionLoading(uid + "_approve");
    try {
      await approveUser(uid, "superadmin");
      setPendingUsers((prev) => prev.filter((u) => u.uid !== uid));
      showMessage("User approved successfully.", "success");
    } catch {
      showMessage("Failed to approve user.", "error");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReject(uid) {
    setActionLoading(uid + "_reject");
    try {
      await rejectUser(uid, "superadmin");
      setPendingUsers((prev) => prev.filter((u) => u.uid !== uid));
      showMessage("User rejected.", "error");
    } catch {
      showMessage("Failed to reject user.", "error");
    } finally {
      setActionLoading(null);
    }
  }

  function showMessage(text, type) {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  }

  const filtered = filter === "all"
    ? pendingUsers
    : pendingUsers.filter((u) => u.role === filter);

  const roleCounts = {
    all: pendingUsers.length,
    schooladmin: pendingUsers.filter((u) => u.role === "schooladmin").length,
    staff: pendingUsers.filter((u) => u.role === "staff").length,
    parent: pendingUsers.filter((u) => u.role === "parent").length,
  };

  const roleLabel = {
    schooladmin: "School Admin",
    staff: "Staff",
    parent: "Parent",
  };

  const roleBadgeClass = {
    schooladmin: "badge-admin",
    staff: "badge-staff",
    parent: "badge-parent",
  };

  return (
    <div className="dashboard-container">

      {/* ─── Sidebar ─── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>EvenHub</h1>
          <span>Super Admin</span>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-item active">
            <span className="nav-icon">👥</span>
            <span>Pending Approvals</span>
          </div>
          <div className="nav-item">
            <span className="nav-icon">🏫</span>
            <span>Schools</span>
          </div>
          <div className="nav-item">
            <span className="nav-icon">👤</span>
            <span>All Users</span>
          </div>
        </nav>
        <div className="sidebar-footer">
          <p>{currentUser?.email}</p>
          <button onClick={() => signOut(auth)}>Sign Out</button>
        </div>
      </aside>

      {/* ─── Main content ─── */}
      <main className="dashboard-main">

        <div className="dashboard-header">
          <div>
            <h2>Pending Approvals</h2>
            <p>Review and manage user registration requests across all schools</p>
          </div>
          <button className="btn-refresh" onClick={fetchPending}>↻ Refresh</button>
        </div>

        {message && (
          <div className={`toast ${message.type}`}>{message.text}</div>
        )}

        <div className="filter-tabs">
          {["all", "schooladmin", "staff", "parent"].map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : roleLabel[f]}
              <span className="tab-count">{roleCounts[f]}</span>
            </button>
          ))}
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-number">{roleCounts.all}</div>
            <div className="stat-label">Total Pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{roleCounts.schooladmin}</div>
            <div className="stat-label">School Admins</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{roleCounts.staff}</div>
            <div className="stat-label">Staff</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{roleCounts.parent}</div>
            <div className="stat-label">Parents</div>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              Fetching pending users...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✓</div>
            <h3>All clear!</h3>
            <p>No pending approvals at the moment.</p>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>School</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.uid}>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge ${roleBadgeClass[user.role]}`}>
                        {roleLabel[user.role] || user.role}
                      </span>
                    </td>
                    <td>{schools[user.school_id] ?? user.school_id}</td>
                    <td>
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>
                      <div className="action-btns">
                        <button
                          className="btn-approve"
                          disabled={actionLoading === user.uid + "_approve"}
                          onClick={() => handleApprove(user.uid)}
                        >
                          {actionLoading === user.uid + "_approve" ? "..." : "Approve"}
                        </button>
                        <button
                          className="btn-reject"
                          disabled={actionLoading === user.uid + "_reject"}
                          onClick={() => handleReject(user.uid)}
                        >
                          {actionLoading === user.uid + "_reject" ? "..." : "Reject"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
