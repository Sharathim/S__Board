import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { auth, signInWithGoogle, signInWithGooglePopup, resolveGoogleRedirectResult, logOut, requestFCMToken } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import api from "../api/axios";
import { switchDeveloperRole } from "../api/developer";
import {
  getStoredDevContext,
  saveStoredDevContext,
  clearStoredDevContext,
} from "../utils/devStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [onboardingData, setOnboardingData] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [devContext, setDevContext] = useState(() => getStoredDevContext());
  const [switchingRole, setSwitchingRole] = useState(false);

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
            clearStoredDevContext();
            setDevContext(null);
            setOnboardingData(res.data);
            setUser(null);
          } else {
            sessionStorage.removeItem("loginRole");
            const verifiedUser = res.data.user;
            if (verifiedUser?.is_developer && verifiedUser?.developer_context) {
              saveStoredDevContext(verifiedUser.developer_context);
              setDevContext(verifiedUser.developer_context);
            } else {
              clearStoredDevContext();
              setDevContext(null);
            }
            setUser(verifiedUser);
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
          clearStoredDevContext();
          setDevContext(null);
          setUser(null);
          setAuthError(msg);
          try { await logOut(); } catch { /* ignore */ }
        }
      } else {
        clearStoredDevContext();
        setDevContext(null);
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

  const switchRole = useCallback(
    async (nextRole, overrides = {}) => {
      if (!user?.is_developer || switchingRole) return null;

      const prevCtx = devContext || user.developer_context || {
        active_role: user.role || "HOD",
        dev_class: "UG_3A",
        is_incharge: true,
        is_coordinator: true,
        forum_role: "Placement Coordinator",
      };

      const targetRole = nextRole || prevCtx.active_role || user.role || "HOD";
      const nextCtx = {
        active_role: targetRole,
        dev_class: overrides.dev_class ?? prevCtx.dev_class ?? "UG_3A",
        is_incharge: overrides.is_incharge ?? prevCtx.is_incharge ?? true,
        is_coordinator: overrides.is_coordinator ?? prevCtx.is_coordinator ?? true,
        forum_role:
          overrides.forum_role !== undefined
            ? overrides.forum_role
            : prevCtx.forum_role ?? "Placement Coordinator",
      };

      setSwitchingRole(true);
      saveStoredDevContext(nextCtx);
      try {
        const res = await switchDeveloperRole({
          role: nextCtx.active_role,
          dev_class: nextCtx.dev_class,
          is_incharge: nextCtx.is_incharge,
          is_coordinator: nextCtx.is_coordinator,
          forum_role: nextCtx.forum_role,
        });
        const updatedCtx = res.data.developer_context || nextCtx;
        const updatedUser = res.data.user;
        saveStoredDevContext(updatedCtx);
        setDevContext(updatedCtx);
        setUser(updatedUser);

        // Clear inactive cached data so switching to Student/Faculty never leaks old HOD cache
        queryClient.removeQueries({ type: "inactive" });
        await queryClient.invalidateQueries();
        return updatedUser;
      } catch (err) {
        saveStoredDevContext(prevCtx);
        throw err;
      } finally {
        setSwitchingRole(false);
      }
    },
    [user, devContext, switchingRole, queryClient]
  );

  const logout = async () => {
    try {
      await logOut();
    } catch (e) {
      console.error("Logout error:", e);
    }
    sessionStorage.removeItem("loginRole");
    sessionStorage.removeItem("justLoggedIn");
    clearStoredDevContext();
    setDevContext(null);
    setUser(null);
    setOnboardingData(null);
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        onboardingData,
        setOnboardingData,
        authError,
        setAuthError,
        loginWithGoogle,
        logout,
        setUser,
        isDeveloper: Boolean(user?.is_developer),
        devContext,
        switchRole,
        switchingRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
