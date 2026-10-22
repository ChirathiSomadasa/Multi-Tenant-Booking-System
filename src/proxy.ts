import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Optimistic check for Better Auth session cookie
  // In development: "better-auth.session_token"
  // In production (HTTPS): "__Secure-better-auth.session_token"
  const sessionCookie =
    request.cookies.get("better-auth.session_token")?.value ||
    request.cookies.get("__Secure-better-auth.session_token")?.value;

  const hasSession = Boolean(sessionCookie);

  // Fast redirect: logged-out users away from /dashboard or /onboarding to /login
  if (
    (pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding")) &&
    !hasSession
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Fast redirect: logged-in users away from /login and /signup to /dashboard
  // Exception: Do not redirect if explicitly flagged (prevents infinite redirect loops when a session is invalid)
  const isAuthBypass =
    request.nextUrl.searchParams.has("auth_error") ||
    request.nextUrl.searchParams.has("logged_out") ||
    request.nextUrl.searchParams.has("force");

  if (
    (pathname.startsWith("/login") || pathname.startsWith("/signup")) &&
    hasSession &&
    !isAuthBypass
  ) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding",
    "/onboarding/:path*",
    "/login",
    "/signup",
  ],
};
