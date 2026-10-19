import { describe, it, expect } from "vitest";
import { slugSchema, createWorkspaceSchema, RESERVED_SLUGS } from "./workspace";

describe("slugSchema", () => {
  describe("Valid slugs", () => {
    it("accepts standard lowercase hyphenated slugs", () => {
      expect(slugSchema.safeParse("sunrise-salon").success).toBe(true);
      expect(slugSchema.safeParse("studio-1").success).toBe(true);
      expect(slugSchema.safeParse("salon123").success).toBe(true);
      expect(slugSchema.safeParse("abc").success).toBe(true);
    });

    it("accepts exactly 3 characters", () => {
      const result = slugSchema.safeParse("a-1");
      expect(result.success).toBe(true);
    });

    it("accepts exactly 40 characters", () => {
      const slug40 = "a".repeat(40);
      const result = slugSchema.safeParse(slug40);
      expect(result.success).toBe(true);
    });

    it("accepts multiple single hyphens between words", () => {
      expect(slugSchema.safeParse("my-awesome-salon-spa").success).toBe(true);
    });
  });

  describe("Length constraints", () => {
    it("rejects slugs with less than 3 characters", () => {
      const result = slugSchema.safeParse("ab");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().formErrors).toContain(
          "Slug must be at least 3 characters long"
        );
      }
    });

    it("rejects slugs with more than 40 characters", () => {
      const slug41 = "a".repeat(41);
      const result = slugSchema.safeParse(slug41);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().formErrors).toContain(
          "Slug cannot exceed 40 characters"
        );
      }
    });
  });

  describe("Format & character constraints", () => {
    it("rejects uppercase letters", () => {
      const result = slugSchema.safeParse("Sunrise-Salon");
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().formErrors).toContain(
          "Slug can only contain lowercase letters, numbers, and hyphens, and cannot start or end with a hyphen"
        );
      }
    });

    it("rejects underscores", () => {
      const result = slugSchema.safeParse("sunrise_salon");
      expect(result.success).toBe(false);
    });

    it("rejects spaces", () => {
      const result = slugSchema.safeParse("sunrise salon");
      expect(result.success).toBe(false);
    });

    it("rejects special characters", () => {
      expect(slugSchema.safeParse("salon!").success).toBe(false);
      expect(slugSchema.safeParse("salon@spa").success).toBe(false);
      expect(slugSchema.safeParse("salon.com").success).toBe(false);
    });

    it("rejects leading hyphen", () => {
      const result = slugSchema.safeParse("-sunrise-salon");
      expect(result.success).toBe(false);
    });

    it("rejects trailing hyphen", () => {
      const result = slugSchema.safeParse("sunrise-salon-");
      expect(result.success).toBe(false);
    });

    it("rejects consecutive hyphens", () => {
      const result = slugSchema.safeParse("sunrise--salon");
      expect(result.success).toBe(false);
    });
  });

  describe("Reserved words", () => {
    it("rejects reserved slug words", () => {
      for (const reserved of RESERVED_SLUGS) {
        const result = slugSchema.safeParse(reserved);
        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.flatten().formErrors).toContain(
            "This slug is reserved and cannot be used"
          );
        }
      }
    });

    it("allows non-reserved slugs that contain reserved words as substrings", () => {
      expect(slugSchema.safeParse("admin-salon").success).toBe(true);
      expect(slugSchema.safeParse("my-dashboard").success).toBe(true);
      expect(slugSchema.safeParse("login-services").success).toBe(true);
    });
  });
});

describe("createWorkspaceSchema", () => {
  it("validates a complete, correct workspace input", () => {
    const input = {
      name: "Sunrise Salon",
      slug: "sunrise-salon",
      timezone: "Asia/Colombo",
    };
    const result = createWorkspaceSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("fails when business name is empty", () => {
    const input = {
      name: "   ",
      slug: "sunrise-salon",
      timezone: "Asia/Colombo",
    };
    const result = createWorkspaceSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.name).toContain(
        "Business name is required"
      );
    }
  });

  it("fails when timezone is invalid", () => {
    const input = {
      name: "Sunrise Salon",
      slug: "sunrise-salon",
      timezone: "Invalid/Not_A_Timezone",
    };
    const result = createWorkspaceSchema.safeParse(input);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.timezone).toContain(
        "Please select a valid IANA timezone"
      );
    }
  });
});
