import { createContext, useContext, useEffect, useState } from "react";
import { auth, signInWithGoogle, signInWithGooglePopup, resolveGoogleRedirectResult, logOut, requestFCMToken } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [onboardingData, setOnboardingData] = useState(null);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    // Only resolve redirect result when returning from an explicit Google redirect sign-in,
    // avoiding unnecessary /__/auth/iframe injection on normal page loads.
    if (sessionStorage.getItem("pendingGoogleRedirect") === "1") {
      sessionStorage.removeItem("pendingGoogleRedirect");
      resolveGoogleRedirectResult().catch((err) => {
        console.error("Redirect sign-in error:", err?.code, err?.message);
      });
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const idToken = await fbUser.getIdToken(true);
          // `loginRole` is only present during a fresh sign-in (used to route
          // new users to onboarding). On a restored/persistent session it's
          // absent — that's fine: the backend identifies an existing user by
          // their Firebase UID and logs them straight in without a role.
          const role = sessionStorage.getItem("loginRole");
          const res = await api.post("/auth/verify", role ? { idToken, role } : { idToken });
          if (res.data.onboarding_required) {
            setOnboardingData(res.data);
            setUser(null);
          } else {
            sessionStorage.removeItem("loginRole");
            setUser(res.data.user);
            setOnboardingData(null);
            const fcmToken = await requestFCMToken();
            if (fcmToken) {
              api.post("/auth/fcm-token", { fcm_token: fcmToken }).catch(() => {});
            }
          }
        } catch (err) {
          const status = err?.response?.status;
          let msg;
          if (!err?.response || status === 502 || status === 503 || status === 504) {
            msg = "Server is temporarily unavailable. Please try again in a moment.";
          } else {
            msg = err?.response?.data?.error || "Sign-in failed. Please try again.";
          }
          sessionStorage.removeItem("loginRole");
          setUser(null);
          setAuthError(msg);
          try { await logOut(); } catch { /* ignore */ }
        }
      } else {
        setUser(null);
        setOnboardingData(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const loginWithGoogle = async (role = null) => {
    setAuthError(null);
    if (role) {
      sessionStorage.setItem("loginRole", role);
    } else {
      sessionStorage.removeItem("loginRole");
    }
    try {
      await signInWithGooglePopup();
    } catch (err) {
      if (err.code === "auth/popup-blocked") {
        await signInWithGoogle();
      } else if (err.code !== "auth/popup-closed-by-user" && err.code !== "auth/cancelled-popup-request") {
        setAuthError(err.message || "Sign-in failed. Please try again.");
      }
    }
  };

  const logout = async () => {
    try {
      await logOut();
    } catch (e) {
      console.error("Logout error:", e);
    }
    sessionStorage.removeItem("loginRole");
    sessionStorage.removeItem("justLoggedIn");
    setUser(null);
    setOnboardingData(null);
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, loading, onboardingData, setOnboardingData, authError, setAuthError, loginWithGoogle, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
