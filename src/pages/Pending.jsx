import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/status.css";

export default function Pending() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut(auth);
    navigate("/login");
  }

  return (
    <div className="status-container">
      <div className="status-card">
        <div className="status-icon pending">⏳</div>
        <h2>Awaiting Approval</h2>
        <p>
          Your account has been registered successfully. A school administrator
          will review your request shortly.
        </p>
        <p className="status-email">
          Registered as: <strong>{currentUser?.email}</strong>
        </p>
        <p className="status-note">
          You will receive an email notification once your account is approved.
          Please check your inbox.
        </p>
        <button className="btn-signout" onClick={handleSignOut}>
          Sign Out
        </button>
      </div>
    </div>
  );
}