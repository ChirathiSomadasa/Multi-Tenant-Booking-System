import { z } from "zod";

export const RESERVED_SLUGS = [
  "b",
  "api",
  "login",
  "signup",
  "signout",
  "dashboard",
  "onboarding",
  "admin",
  "settings",
  "account",
  "auth",
  "app",
  "checkout",
  "booking",
  "bookings",
  "help",
  "support",
  "billing",
  "terms",
  "privacy",
  "root",
  "null",
  "undefined",
  "public",
  "static",
  "_next",
] as const;

export const slugSchema = z
  .string()
  .trim()
  .min(3, "Slug must be at least 3 characters long")
  .max(40, "Slug cannot exceed 40 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug can only contain lowercase letters, numbers, and hyphens, and cannot start or end with a hyphen"
  )
  .refine(
    (slug) =>
      !RESERVED_SLUGS.includes(
        slug.toLowerCase() as (typeof RESERVED_SLUGS)[number]
      ),
    {
      message: "This slug is reserved and cannot be used",
    }
  );

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Business name is required")
    .max(100, "Business name cannot exceed 100 characters"),
  slug: slugSchema,
  timezone: z
    .string()
    .trim()
    .min(1, "Timezone is required")
    .refine(
      (tz) => {
        try {
          Intl.DateTimeFormat(undefined, { timeZone: tz });
          return true;
        } catch {
          return false;
        }
      },
      {
        message: "Please select a valid IANA timezone",
      }
    ),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
