import { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { getPendingUsers, approveUser, rejectUser, getPendingStudents, updateStudentStatus } from "../services/api";

import "../styles/dashboard.css";


export default function SchoolAdminDashboard() {
    const { currentUser, userProfile, schoolName } = useAuth();
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [filter, setFilter] = useState("all");
    const [message, setMessage] = useState(null);
    const [pendingStudents, setPendingStudents] = useState([]);

    useEffect(() => {
        if (userProfile?.school_id) fetchPending();
    }, [userProfile]);

    async function fetchPending() {
        setLoading(true);
        try {
            const [usersRes, studentsRes] = await Promise.all([
                getPendingUsers("schooladmin", userProfile.school_id),
                getPendingStudents("schooladmin", userProfile.school_id),
            ]);
            setPendingUsers(usersRes.users || []);
            setPendingStudents(studentsRes.students || []);
        } catch {
            showMessage("Failed to load pending approvals.", "error");
        } finally {
            setLoading(false);
        }
    }

    async function handleApproveStudent(student_id) {
        try {
            await updateStudentStatus(student_id, "approved");
            setPendingStudents((prev) => prev.filter((s) => s.student_id !== student_id));
            showMessage("Student approved.", "success");
        } catch {
            showMessage("Failed to approve student.", "error");
        }
    }

    async function handleRejectStudent(student_id) {
        try {
            await updateStudentStatus(student_id, "rejected");
            setPendingStudents((prev) => prev.filter((s) => s.student_id !== student_id));
            showMessage("Student rejected.", "error");
        } catch {
            showMessage("Failed to reject student.", "error");
        }
    }

    async function handleApprove(uid) {
        setActionLoading(uid + "_approve");
        try {
            await approveUser(uid, "schooladmin");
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
            await rejectUser(uid, "schooladmin");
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
                    <span>School Admin</span>
                </div>
                <nav className="sidebar-nav">
                    <div className="nav-item active">
                        <span className="nav-icon">👥</span>
                        <span>Pending Approvals</span>
                    </div>
                    <div className="nav-item">
                        <span className="nav-icon">👩‍🏫</span>
                        <span>Staff</span>
                    </div>
                    <div className="nav-item">
                        <span className="nav-icon">👨‍👩‍👧</span>
                        <span>Parents</span>
                    </div>
                    <div className="nav-item">
                        <span className="nav-icon">🎓</span>
                        <span>Students</span>
                    </div>
                    <div className="nav-item">
                        <span className="nav-icon">🍱</span>
                        <span>Lunch Orders</span>
                    </div>
                    <div className="nav-item">
                        <span className="nav-icon">📋</span>
                        <span>Attendance</span>
                    </div>
                </nav>
                <div className="sidebar-footer">
                    <p className="footer-email">{currentUser?.email}</p>
                    <p className="footer-school">
                        {schoolName ?? userProfile?.school_id}
                    </p>
                    <button onClick={() => signOut(auth)}>Sign Out</button>
                </div>
            </aside>

            {/* ─── Main content ─── */}
            <main className="dashboard-main">

                <div className="dashboard-header">
                    <div>
                        <h2>Pending Approvals</h2>
                        <p>
                            Review registrations for{" "}
                            <strong>{schoolName ?? userProfile?.school_id}</strong>
                        </p>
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
                        <p>No pending approvals for your school.</p>
                    </div>
                ) : (
                    <div className="users-table-wrapper">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>Email</th>
                                    <th>Role</th>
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

                {pendingStudents.length > 0 && (
                    <div style={{ marginTop: "1.5rem" }}>
                        <h3 style={{
                            fontSize: "1rem",
                            fontWeight: 600,
                            color: "var(--text-primary)",
                            marginBottom: "1rem"
                        }}>
                            Pending Student Registrations
                        </h3>
                        <div className="users-table-wrapper">
                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Grade</th>
                                        <th>Date of Birth</th>
                                        <th>Allergies</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingStudents.map((s) => (
                                        <tr key={s.student_id}>
                                            <td>{s.first_name} {s.last_name}</td>
                                            <td>{s.grade}</td>
                                            <td>{s.date_of_birth
                                                ? new Date(s.date_of_birth).toLocaleDateString()
                                                : "—"}
                                            </td>
                                            <td>{s.allergies || "None"}</td>
                                            <td>
                                                <div className="action-btns">
                                                    <button
                                                        className="btn-approve"
                                                        onClick={() => handleApproveStudent(s.student_id)}
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        className="btn-reject"
                                                        onClick={() => handleRejectStudent(s.student_id)}
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
