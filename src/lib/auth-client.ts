import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // In the browser, dynamically resolve the current origin so deployment URLs (e.g. Vercel)
  // never attempt cross-origin requests to hardcoded localhost:3000
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "",
});

export const { signIn, signUp, signOut, useSession } = authClient;
