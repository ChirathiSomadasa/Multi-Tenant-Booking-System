export { cn } from "cn";

/**
 * Converts an arbitrary text string (such as a business name) into
 * a clean, URL-friendly slug.
 */
export function formatSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}
