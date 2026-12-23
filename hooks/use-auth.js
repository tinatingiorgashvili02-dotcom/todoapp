import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

const SIGN_IN_ERRORS = {
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/unauthorized-domain": "This address isn't allowed yet. Add it to Authorized domains in Firebase.",
  "auth/operation-not-allowed": "Google sign-in isn't turned on in Firebase yet.",
};
const CANCELLED = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

// Asks our server for permission first. It allows 5 attempts a minute, then
// blocks for 15 minutes.
async function checkSignInLimit() {
  const response = await fetch("/api/auth/attempt", { method: "POST" });
  if (response.ok) return;
  if (response.status === 429) {
    const { retryAfter } = await response.json();
    const minutes = Math.ceil(retryAfter / 60);
    throw Object.assign(new Error("Too many sign-in attempts"), {
      userMessage: `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
    });
  }
  throw new Error(`Sign-in check failed: ${response.status}`);
}

// `user` is undefined until Firebase knows whether someone is signed in.
export function useAuth() {
  const [user, setUser] = useState(undefined);
  const [error, setError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  async function signIn() {
    setIsSigningIn(true);
    setError("");
    try {
      await checkSignInLimit();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
    } catch (error) {
      if (!CANCELLED.includes(error.code)) {
        console.error(error);
        setError(
          error.userMessage ??
            SIGN_IN_ERRORS[error.code] ??
            "Sign-in didn't work. Please try again.",
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  }

  return { user, error, isSigningIn, signIn, signOut: () => firebaseSignOut(auth) };
}
