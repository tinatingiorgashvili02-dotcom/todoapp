import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const SIGN_IN_FAILED = "Sign-in didn't work. Please try again.";

function getErrorMessage(error) {
  if (error.status !== 429) return SIGN_IN_FAILED;
  const minutes = Math.ceil(error.retryAfter / 60);
  return `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

// `user` is undefined until we know whether someone is signed in.
export function useAuth() {
  const { data: session, isPending } = authClient.useSession();
  const [error, setError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    // Google sends people back with ?error=... when sign-in fails or is cancelled.
    const reason = new URLSearchParams(window.location.search).get("error");
    if (reason) {
      if (reason !== "access_denied") setError(SIGN_IN_FAILED);
      window.history.replaceState(null, "", "/");
    }
    // Makes the button usable again after pressing Back on Google's page.
    const reset = () => setIsSigningIn(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function signIn() {
    setIsSigningIn(true);
    setError("");
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
        errorCallbackURL: "/",
      });
      // Without an error, the browser is now on its way to Google.
      if (!error) return;
      setError(getErrorMessage(error));
    } catch (error) {
      console.error(error);
      setError("No connection. Check your internet and try again.");
    }
    setIsSigningIn(false);
  }

  return {
    user: isPending ? undefined : (session?.user ?? null),
    error,
    isSigningIn,
    signIn,
    signOut: () => authClient.signOut(),
  };
}
