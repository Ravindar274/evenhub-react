import { useState, useEffect, useRef } from "react";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { Link, useNavigate } from "react-router-dom";
import { getSchools, registerUser } from "../services/api";
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateName,
  validatePhone,
  validateRequired,
} from "../utils/validators";
import "../styles/login.css";
import "../styles/register.css";

export default function Register() {
  const navigate = useNavigate();

  // ─── Step tracking ────────────────────────────────────────
  const [step, setStep] = useState(1);

  // ─── School search state ──────────────────────────────────
  const [schools, setSchools] = useState([]);
  const [schoolSearch, setSchoolSearch] = useState("");
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // ─── Role & profile state ─────────────────────────────────
  const [role, setRole] = useState("");
  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    home_address: "",
    emergency_contact: "",
    designation: "",
    employee_id: "",
  });

  // ─── Account state ────────────────────────────────────────
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // ─── UI state ─────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  // ─── Load schools on mount ────────────────────────────────
  useEffect(() => {
    getSchools()
      .then((res) => setSchools(res.schools || []))
      .catch(() => setServerError("Could not load schools. Please try again."));
  }, []);

  // ─── Close dropdown on outside click ─────────────────────
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ─── Filter schools (top 10) ──────────────────────────────
  const filteredSchools = (
    schoolSearch.trim() === ""
      ? schools
      : schools.filter((s) =>
          s.name?.toLowerCase().includes(schoolSearch.toLowerCase())
        )
  ).slice(0, 10);

  function handleSchoolSelect(school) {
    setSelectedSchool(school);
    setSchoolSearch(school.name);
    setDropdownOpen(false);
    setErrors((prev) => ({ ...prev, school: null }));
  }

  function updateProfile(field, value) {
    setProfile((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  }

  // ─── Step validations ─────────────────────────────────────
  function validateStep1() {
    if (!selectedSchool) {
      setErrors({ school: "Please select a school from the list." });
      return false;
    }
    return true;
  }

  function validateStep2() {
    if (!role) {
      setErrors({ role: "Please select a role to continue." });
      return false;
    }
    return true;
  }

  function validateStep3() {
    const newErrors = {};
    const firstErr = validateName(profile.first_name, "First name");
    const lastErr = validateName(profile.last_name, "Last name");
    const phoneErr = validatePhone(profile.phone);
    if (firstErr) newErrors.first_name = firstErr;
    if (lastErr) newErrors.last_name = lastErr;
    if (phoneErr) newErrors.phone = phoneErr;

    if (role === "parent") {
      const addrErr = validateRequired(profile.home_address, "Home address");
      const emergErr = validateRequired(profile.emergency_contact, "Emergency contact");
      if (addrErr) newErrors.home_address = addrErr;
      if (emergErr) newErrors.emergency_contact = emergErr;
    }

    if (role === "staff" || role === "schooladmin") {
      const desigErr = validateRequired(profile.designation, "Designation");
      const empErr = validateRequired(profile.employee_id, "Employee ID");
      if (desigErr) newErrors.designation = desigErr;
      if (empErr) newErrors.employee_id = empErr;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function validateStep4() {
    const newErrors = {};
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(password, confirm);
    if (emailErr) newErrors.email = emailErr;
    if (passErr) newErrors.password = passErr;
    if (confirmErr) newErrors.confirm = confirmErr;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ─── Final submit ─────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    if (!validateStep4()) return;
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await registerUser(user.uid, email, role, selectedSchool.school_id, profile);
      await signOut(auth);
      navigate("/login");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setErrors((prev) => ({ ...prev, email: "An account with this email already exists." }));
      } else {
        setServerError(err.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-card register-card">

        <div className="login-header">
          <h1>EvenHub</h1>
          <p>Create your account</p>
        </div>

        {/* ─── Step indicator ─── */}
        <div className="steps">
          {["School", "Role", "Details", "Account"].map((label, i) => (
            <div
              key={i}
              className={`step ${step === i + 1 ? "active" : ""} ${step > i + 1 ? "done" : ""}`}
            >
              <div className="step-circle">{step > i + 1 ? "✓" : i + 1}</div>
              <span>{label}</span>
            </div>
          ))}
        </div>

        {serverError && <p className="error-message">{serverError}</p>}

        {/* ─── Step 1: School search ─── */}
        {step === 1 && (
          <div className="step-content">
            <div className="form-group school-search-wrapper" ref={dropdownRef}>
              <label>Search your school</label>
              <input
                type="text"
                placeholder="Click to browse or type school name..."
                value={schoolSearch}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setSchoolSearch(e.target.value);
                  setSelectedSchool(null);
                  setDropdownOpen(true);
                  if (errors.school) setErrors((prev) => ({ ...prev, school: null }));
                }}
                className={errors.school ? "input-error" : ""}
                autoComplete="off"
              />
              {errors.school && (
                <span className="field-error">{errors.school}</span>
              )}

              {dropdownOpen && (
                <div className="school-dropdown">
                  {filteredSchools.length === 0 ? (
                    <div className="school-dropdown-empty">
                      No schools found matching "{schoolSearch}"
                    </div>
                  ) : (
                    filteredSchools.map((s) => (
                      <div
                        key={s.school_id}
                        className={`school-dropdown-item ${selectedSchool?.school_id === s.school_id ? "selected" : ""}`}
                        onMouseDown={() => handleSchoolSelect(s)}
                      >
                        <span className="school-name">{s.name}</span>
                        <span className="school-address">{s.address}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {selectedSchool && (
              <div className="selected-school-badge">
                ✓ {selectedSchool.name}
              </div>
            )}

            <button
              className="btn-primary"
              onClick={() => { if (validateStep1()) { setErrors({}); setStep(2); } }}
            >
              Continue
            </button>
          </div>
        )}

        {/* ─── Step 2: Role selection ─── */}
        {step === 2 && (
          <div className="step-content">
            <p className="step-label">
              Registering at <strong>{selectedSchool?.name}</strong>
            </p>
            <div className="role-cards">
              <div
                className={`role-card ${role === "schooladmin" ? "selected" : ""}`}
                onClick={() => { setRole("schooladmin"); setErrors({}); }}
              >
                <div className="role-icon">🏫</div>
                <div className="role-title">School Admin</div>
                <div className="role-desc">Manage your school on EvenHub</div>
              </div>
              <div
                className={`role-card ${role === "staff" ? "selected" : ""}`}
                onClick={() => { setRole("staff"); setErrors({}); }}
              >
                <div className="role-icon">👩‍🏫</div>
                <div className="role-title">Staff</div>
                <div className="role-desc">Teacher or school administrator</div>
              </div>
              <div
                className={`role-card ${role === "parent" ? "selected" : ""}`}
                onClick={() => { setRole("parent"); setErrors({}); }}
              >
                <div className="role-icon">👨‍👩‍👧</div>
                <div className="role-title">Parent</div>
                <div className="role-desc">Monitor your child's activities</div>
              </div>
            </div>
            {errors.role && <p className="field-error">{errors.role}</p>}
            <div className="step-nav">
              <button className="btn-secondary" onClick={() => setStep(1)}>Back</button>
              <button
                className="btn-primary"
                onClick={() => { if (validateStep2()) { setErrors({}); setStep(3); } }}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* ─── Step 3: Profile details ─── */}
        {step === 3 && (
          <div className="step-content">
            <p className="step-label">Tell us about yourself</p>

            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  value={profile.first_name}
                  onChange={(e) => updateProfile("first_name", e.target.value)}
                  className={errors.first_name ? "input-error" : ""}
                />
                {errors.first_name && <span className="field-error">{errors.first_name}</span>}
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input
                  type="text"
                  value={profile.last_name}
                  onChange={(e) => updateProfile("last_name", e.target.value)}
                  className={errors.last_name ? "input-error" : ""}
                />
                {errors.last_name && <span className="field-error">{errors.last_name}</span>}
              </div>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="e.g. 4161234567"
                value={profile.phone}
                onChange={(e) => updateProfile("phone", e.target.value)}
                className={errors.phone ? "input-error" : ""}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            {role === "parent" && (
              <>
                <div className="form-group">
                  <label>Home Address</label>
                  <input
                    type="text"
                    value={profile.home_address}
                    onChange={(e) => updateProfile("home_address", e.target.value)}
                    className={errors.home_address ? "input-error" : ""}
                  />
                  {errors.home_address && <span className="field-error">{errors.home_address}</span>}
                </div>
                <div className="form-group">
                  <label>Emergency Contact</label>
                  <input
                    type="text"
                    placeholder="Name & phone number"
                    value={profile.emergency_contact}
                    onChange={(e) => updateProfile("emergency_contact", e.target.value)}
                    className={errors.emergency_contact ? "input-error" : ""}
                  />
                  {errors.emergency_contact && <span className="field-error">{errors.emergency_contact}</span>}
                </div>
              </>
            )}

            {(role === "staff" || role === "schooladmin") && (
              <>
                <div className="form-group">
                  <label>Designation</label>
                  <select
                    value={profile.designation}
                    onChange={(e) => updateProfile("designation", e.target.value)}
                    className={errors.designation ? "input-error" : ""}
                  >
                    <option value="">Select designation</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Admin">Admin</option>
                    <option value="Counselor">Counselor</option>
                    <option value="Support Staff">Support Staff</option>
                  </select>
                  {errors.designation && <span className="field-error">{errors.designation}</span>}
                </div>
                <div className="form-group">
                  <label>Employee ID</label>
                  <input
                    type="text"
                    value={profile.employee_id}
                    onChange={(e) => updateProfile("employee_id", e.target.value)}
                    className={errors.employee_id ? "input-error" : ""}
                  />
                  {errors.employee_id && <span className="field-error">{errors.employee_id}</span>}
                </div>
              </>
            )}

            <div className="step-nav">
              <button className="btn-secondary" onClick={() => setStep(2)}>Back</button>
              <button
                className="btn-primary"
                onClick={() => { if (validateStep3()) { setErrors({}); setStep(4); } }}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* ─── Step 4: Account credentials ─── */}
        {step === 4 && (
          <form onSubmit={handleSubmit} noValidate>
            <p className="step-label">Set up your login credentials</p>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="you@school.edu"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
                }}
                className={errors.email ? "input-error" : ""}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
                }}
                className={errors.password ? "input-error" : ""}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  if (errors.confirm) setErrors((prev) => ({ ...prev, confirm: null }));
                }}
                className={errors.confirm ? "input-error" : ""}
              />
              {errors.confirm && <span className="field-error">{errors.confirm}</span>}
            </div>

            <div className="step-nav">
              <button type="button" className="btn-secondary" onClick={() => setStep(3)}>Back</button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </div>
          </form>
        )}

        <div className="login-divider">or</div>
        <p style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--primary)", fontWeight: 500 }}>
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
}
