import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

describe("Next.js 16 proxy request interceptor", () => {
  describe("Logged-out users (no session cookie)", () => {
    it("redirects /dashboard to /login", () => {
      const request = new NextRequest("http://localhost:3000/dashboard");
      const response = proxy(request);

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login"
      );
    });

    it("redirects nested /dashboard subpaths to /login", () => {
      const request = new NextRequest(
        "http://localhost:3000/dashboard/settings"
      );
      const response = proxy(request);

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login"
      );
    });

    it("redirects /onboarding to /login", () => {
      const request = new NextRequest("http://localhost:3000/onboarding");
      const response = proxy(request);

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login"
      );
    });

    it("redirects nested /onboarding subpaths to /login", () => {
      const request = new NextRequest(
        "http://localhost:3000/onboarding/step-2"
      );
      const response = proxy(request);

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login"
      );
    });

    it("allows logged-out users to access /login", () => {
      const request = new NextRequest("http://localhost:3000/login");
      const response = proxy(request);

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });

    it("allows logged-out users to access /signup", () => {
      const request = new NextRequest("http://localhost:3000/signup");
      const response = proxy(request);

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });
  });

  describe("Logged-in users (session cookie present)", () => {
    it("redirects /login to /dashboard", () => {
      const request = new NextRequest("http://localhost:3000/login", {
        headers: {
          cookie: "better-auth.session_token=valid_session_token_123",
        },
      });
      const response = proxy(request);

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/dashboard"
      );
    });

    it("redirects /signup to /dashboard", () => {
      const request = new NextRequest("http://localhost:3000/signup", {
        headers: {
          cookie: "better-auth.session_token=valid_session_token_123",
        },
      });
      const response = proxy(request);

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/dashboard"
      );
    });

    it("supports __Secure-better-auth.session_token in HTTPS environments", () => {
      const request = new NextRequest("https://example.com/login", {
        headers: {
          cookie: "__Secure-better-auth.session_token=secure_token_abc",
        },
      });
      const response = proxy(request);

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "https://example.com/dashboard"
      );
    });

    it("allows logged-in users to access /dashboard", () => {
      const request = new NextRequest("http://localhost:3000/dashboard", {
        headers: {
          cookie: "better-auth.session_token=valid_session_token_123",
        },
      });
      const response = proxy(request);

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });

    it("allows logged-in users to access /onboarding", () => {
      const request = new NextRequest("http://localhost:3000/onboarding", {
        headers: {
          cookie: "better-auth.session_token=valid_session_token_123",
        },
      });
      const response = proxy(request);

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });

    it("allows logged-in users to access /login when auth_error is present (breaks redirect loop)", () => {
      const request = new NextRequest(
        "http://localhost:3000/login?auth_error=session_required",
        {
          headers: {
            cookie: "better-auth.session_token=stale_token_123",
          },
        }
      );
      const response = proxy(request);

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });
  });
});
