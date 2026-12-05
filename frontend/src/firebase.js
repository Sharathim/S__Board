import { initializeApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  GoogleAuthProvider,
  signInWithRedirect,
  signInWithPopup,
  getRedirectResult,
  signOut,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserPopupRedirectResolver,
} from "firebase/auth";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { appConfig } from "./runtimeConfig";

const firebaseConfig = {
  apiKey: appConfig.firebaseApiKey,
  authDomain: appConfig.firebaseAuthDomain,
  projectId: appConfig.firebaseProjectId,
  storageBucket: appConfig.firebaseStorageBucket,
  messagingSenderId: appConfig.firebaseMessagingSenderId,
  appId: appConfig.firebaseAppId,
};

const app = initializeApp(firebaseConfig);

// Initialize Auth without eagerly mounting the hidden /__/auth/iframe?apiKey=...
// DOM element on every page load; pass browserPopupRedirectResolver only when
// interactive Google sign-in / redirect resolution actually runs.
let authInstance;
try {
  authInstance = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  });
} catch {
  authInstance = getAuth(app);
}
export const auth = authInstance;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// Prevent Firebase Messaging crash on insecure HTTP origin or unsupported browser
let messagingInstance = null;
try {
  messagingInstance = getMessaging(app);
} catch (err) {
  console.warn("Firebase Messaging is not supported or not in a secure context (HTTPS):", err);
}

export const messaging = messagingInstance;

export const signInWithGoogle = () => {
  sessionStorage.setItem("pendingGoogleRedirect", "1");
  return signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);
};
export const signInWithGooglePopup = () =>
  signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
export const resolveGoogleRedirectResult = () =>
  getRedirectResult(auth, browserPopupRedirectResolver);
export { getRedirectResult };
export const logOut = () => signOut(auth);

export const requestFCMToken = async () => {
  if (!messaging) return null;
  try {
    const token = await getToken(messaging, {
      vapidKey: appConfig.firebaseVapidKey,
    });
    return token;
  } catch {
    return null;
  }
};

export const onFCMMessage = (callback) => {
  if (!messaging) return () => {};
  return onMessage(messaging, callback);
};
