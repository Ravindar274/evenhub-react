import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useNavigate } from "react-router-dom";
import "../styles/status.css";

export default function Rejected() {
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut(auth);
    navigate("/login");
  }

  return (
    <div className="status-container">
      <div className="status-card">
        <div className="status-icon rejected">✕</div>
        <h2>Account Not Approved</h2>
        <p>
          Unfortunately your registration was not approved at this time.
        </p>
        <p className="status-note">
          Please contact your school administrator for more information,
          or register again with the correct details.
        </p>
        <div className="status-actions">
          <button className="btn-signout" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}