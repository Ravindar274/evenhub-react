import { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getStudentsByParent, addStudent } from "../services/api";
import ChatFab from "../components/ChatFab";
import "../styles/dashboard.css";
import "../styles/children.css";

export default function MyChildren() {
  const { currentUser, userProfile, schoolName } = useAuth();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    grade: "",
    date_of_birth: "",
    student_id_number: "",
    allergies: "",
    photo_url: "",
  });

  useEffect(() => {
    if (currentUser) fetchStudents();
  }, [currentUser]);

  async function handleSignOut() {
    await signOut(auth);
    navigate("/login");
  }

  async function fetchStudents() {
    setLoading(true);
    try {
      const res = await getStudentsByParent(currentUser.uid);
      setStudents(res.students || []);
    } catch {
      showMessage("Failed to load students.", "error");
    } finally {
      setLoading(false);
    }
  }

  function updateForm(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  }

  function validate() {
    const newErrors = {};
    if (!form.first_name.trim()) newErrors.first_name = "First name is required.";
    if (!form.last_name.trim()) newErrors.last_name = "Last name is required.";
    if (!form.grade.trim()) newErrors.grade = "Grade is required.";
    if (!form.date_of_birth) newErrors.date_of_birth = "Date of birth is required.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await addStudent({
        ...form,
        parent_uid: currentUser.uid,
        school_id: userProfile.school_id,
      });
      setForm({
        first_name: "", last_name: "", grade: "",
        date_of_birth: "", student_id_number: "",
        allergies: "", photo_url: "",
      });
      setShowForm(false);
      showMessage("Child added successfully. Awaiting admin approval.", "success");
      fetchStudents();
    } catch {
      showMessage("Failed to add child. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  function showMessage(text, type) {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  }

  const statusBadge = {
    pending: { label: "Pending Approval", cls: "badge-pending" },
    approved: { label: "Approved", cls: "badge-approved" },
    rejected: { label: "Rejected", cls: "badge-rejected" },
  };

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>EvenHub</h1>
          <span>Parent</span>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-item" onClick={() => navigate("/dashboard")}>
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
          <div className="nav-item active">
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

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h2>My Children</h2>
            <p>Manage your children's profiles at {schoolName}</p>
          </div>
          {!showForm && (
            <button className="btn-add" onClick={() => setShowForm(true)}>
              + Add Child
            </button>
          )}
        </div>

        {message && (
          <div className={`toast ${message.type}`}>{message.text}</div>
        )}

        {/* ─── Add Child Form ─── */}
        {showForm && (
          <div className="child-form-card">
            <div className="child-form-header">
              <h3>Add a Child</h3>
              <button
                className="btn-close"
                onClick={() => { setShowForm(false); setErrors({}); }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    value={form.first_name}
                    onChange={(e) => updateForm("first_name", e.target.value)}
                    className={errors.first_name ? "input-error" : ""}
                  />
                  {errors.first_name && <span className="field-error">{errors.first_name}</span>}
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    value={form.last_name}
                    onChange={(e) => updateForm("last_name", e.target.value)}
                    className={errors.last_name ? "input-error" : ""}
                  />
                  {errors.last_name && <span className="field-error">{errors.last_name}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Grade / Class *</label>
                  <input
                    type="text"
                    placeholder="e.g. Grade 3, Class 4B"
                    value={form.grade}
                    onChange={(e) => updateForm("grade", e.target.value)}
                    className={errors.grade ? "input-error" : ""}
                  />
                  {errors.grade && <span className="field-error">{errors.grade}</span>}
                </div>
                <div className="form-group">
                  <label>Date of Birth *</label>
                  <input
                    type="date"
                    value={form.date_of_birth}
                    onChange={(e) => updateForm("date_of_birth", e.target.value)}
                    className={errors.date_of_birth ? "input-error" : ""}
                  />
                  {errors.date_of_birth && <span className="field-error">{errors.date_of_birth}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Student ID Number</label>
                  <input
                    type="text"
                    placeholder="Optional — assigned by school"
                    value={form.student_id_number}
                    onChange={(e) => updateForm("student_id_number", e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Photo URL</label>
                  <input
                    type="url"
                    placeholder="Optional — paste image link"
                    value={form.photo_url}
                    onChange={(e) => updateForm("photo_url", e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Allergies / Medical Notes</label>
                <textarea
                  placeholder="e.g. Peanut allergy, asthma inhaler required..."
                  value={form.allergies}
                  onChange={(e) => updateForm("allergies", e.target.value)}
                  rows={3}
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => { setShowForm(false); setErrors({}); }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? "Saving..." : "Add Child"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ─── Students list ─── */}
        {loading ? (
          <div className="loading-state">
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              Loading children...
            </p>
          </div>
        ) : students.length === 0 && !showForm ? (
          <div className="empty-state">
            <div className="empty-icon">🎓</div>
            <h3>No children added yet</h3>
            <p>Click "Add Child" to register your child at {schoolName}.</p>
          </div>
        ) : (
          <div className="children-grid">
            {students.map((student) => (
              <div key={student.student_id} className="child-card">
                <div className="child-avatar">
                  {student.photo_url ? (
                    <img src={student.photo_url} alt={student.first_name} />
                  ) : (
                    <div className="child-avatar-placeholder">
                      {student.first_name?.[0]}{student.last_name?.[0]}
                    </div>
                  )}
                </div>
                <div className="child-info">
                  <div className="child-name">
                    {student.first_name} {student.last_name}
                  </div>
                  <div className="child-grade">{student.grade}</div>
                  {student.allergies && (
                    <div className="child-allergy">
                      ⚠️ {student.allergies}
                    </div>
                  )}
                  <div className="child-meta">
                    DOB: {student.date_of_birth
                      ? new Date(student.date_of_birth).toLocaleDateString()
                      : "—"}
                  </div>
                </div>
                <div className="child-status">
                  <span className={`badge ${statusBadge[student.status]?.cls}`}>
                    {statusBadge[student.status]?.label ?? student.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <ChatFab />
    </div>
  );
}
