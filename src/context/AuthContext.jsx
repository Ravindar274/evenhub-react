import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/config";
import { getUser, getSchoolById } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [schoolName, setSchoolName] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        try {
          const res = await getUser(user.uid);
          const profile = res.user ?? null;
          setUserProfile(profile);

          if (profile?.school_id && profile.school_id !== "ALL") {
            const schoolRes = await getSchoolById(profile.school_id);
            setSchoolName(schoolRes.school?.name ?? profile.school_id);
          } else {
            setSchoolName("All Schools");
          }
        } catch {
          setUserProfile(null);
          setSchoolName(null);
        }
      } else {
        setUserProfile(null);
        setSchoolName(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, userProfile, schoolName }}>
      {!loading ? children : <LoadingScreen />}
    </AuthContext.Provider>
  );
}

function LoadingScreen() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #f5f3ff 0%, #fef3c7 100%)",
      gap: "1rem",
    }}>
      <div style={{
        width: "48px",
        height: "48px",
        border: "3px solid #ede9fe",
        borderTop: "3px solid #7c3aed",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      <p style={{
        fontFamily: "DM Sans, sans-serif",
        fontSize: "0.9rem",
        color: "#6b7280",
      }}>
        Loading EvenHub...
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
