import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock next/headers and next/navigation
vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers()),
}));

const mockRedirect = vi.fn((url: string) => {
  const err = new Error(`NEXT_REDIRECT: ${url}`);
  // @ts-expect-error Next.js internal redirect indicator
  err.digest = `NEXT_REDIRECT;replace;${url};307;;`;
  throw err;
});

vi.mock("next/navigation", () => ({
  redirect: (url: string) => mockRedirect(url),
}));

// Mock auth.api.getSession
const mockGetSession = vi.fn();
vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
    },
  },
}));

import { getSession, requireSession } from "./session";

describe("src/lib/session.ts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getSession()", () => {
    it("returns session object when authenticated", async () => {
      const mockUserSession = {
        user: { id: "user-123", email: "demo@example.com", name: "Demo User" },
        session: { id: "sess-456", userId: "user-123", token: "tok-abc" },
      };
      mockGetSession.mockResolvedValueOnce(mockUserSession);

      const result = await getSession();
      expect(result).toEqual(mockUserSession);
    });

    it("returns null when unauthenticated", async () => {
      mockGetSession.mockResolvedValueOnce(null);

      const result = await getSession();
      expect(result).toBeNull();
    });
  });

  describe("requireSession()", () => {
    it("returns session when user is authenticated", async () => {
      const mockUserSession = {
        user: { id: "user-123", email: "demo@example.com" },
        session: { id: "sess-456" },
      };
      mockGetSession.mockResolvedValueOnce(mockUserSession);

      const result = await requireSession();
      expect(result).toEqual(mockUserSession);
      expect(mockRedirect).not.toHaveBeenCalled();
    });

    it("redirects to /login when session is null", async () => {
      mockGetSession.mockResolvedValueOnce(null);

      await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT: /login?auth_error=session_required");
      expect(mockRedirect).toHaveBeenCalledWith("/login?auth_error=session_required");
    });

    it("redirects to /login when session has no user", async () => {
      mockGetSession.mockResolvedValueOnce({ user: null });

      await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT: /login?auth_error=session_required");
      expect(mockRedirect).toHaveBeenCalledWith("/login?auth_error=session_required");
    });
  });
});
