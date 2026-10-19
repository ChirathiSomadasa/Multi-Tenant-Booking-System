"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Globe,
  Link as LinkIcon,
  Sparkles,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { createWorkspace } from "@/app/actions/workspace";
import { slugSchema } from "@/lib/validators/workspace";

interface OnboardingFormProps {
  user: {
    id: string;
    email: string;
    name?: string | null;
  };
}

// Curated list of popular IANA timezones with Asia/Colombo as default
const POPULAR_TIMEZONES = [
  { value: "Asia/Colombo", label: "Asia/Colombo (UTC+05:30) - Default" },
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "America/New_York", label: "America/New_York (Eastern Time)" },
  { value: "America/Chicago", label: "America/Chicago (Central Time)" },
  { value: "America/Denver", label: "America/Denver (Mountain Time)" },
  { value: "America/Los_Angeles", label: "America/Los_Angeles (Pacific Time)" },
  { value: "Europe/London", label: "Europe/London (Greenwich Mean Time)" },
  { value: "Europe/Paris", label: "Europe/Paris (Central European Time)" },
  { value: "Europe/Berlin", label: "Europe/Berlin (Central European Time)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (Gulf Standard Time)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (Singapore Time)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (Japan Standard Time)" },
  { value: "Australia/Sydney", label: "Australia/Sydney (AEST)" },
];

/**
 * Converts a business name string into a sanitized URL-safe slug candidate
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "") // remove non-alphanumeric/spaces/hyphens
    .replace(/[\s_]+/g, "-") // replace spaces and underscores with hyphen
    .replace(/-+/g, "-") // collapse consecutive hyphens
    .replace(/^-+|-+$/g, "") // trim hyphens from start/end
    .slice(0, 40); // cap to 40 characters
}

export function OnboardingForm({ user }: OnboardingFormProps) {
  const router = useRouter();

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = React.useState(false);
  const [timezone, setTimezone] = React.useState("Asia/Colombo");

  const [errors, setErrors] = React.useState<{
    name?: string[];
    slug?: string[];
    timezone?: string[];
    general?: string[];
  }>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Handle business name change with auto-suggested slug
  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newName = e.target.value;
    setName(newName);

    if (errors.name) {
      setErrors((prev) => ({ ...prev, name: undefined }));
    }

    if (!isSlugManuallyEdited) {
      const suggestedSlug = slugify(newName);
      setSlug(suggestedSlug);
      if (errors.slug) {
        setErrors((prev) => ({ ...prev, slug: undefined }));
      }
    }
  }

  // Handle manual slug editing
  function handleSlugChange(e: React.ChangeEvent<HTMLInputElement>) {
    setIsSlugManuallyEdited(true);
    const newSlug = e.target.value.toLowerCase().replace(/\s+/g, "-");
    setSlug(newSlug);

    if (errors.slug) {
      setErrors((prev) => ({ ...prev, slug: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    // Client-side quick check on slug
    const slugCheck = slugSchema.safeParse(slug);
    if (!slugCheck.success) {
      setErrors({
        slug: slugCheck.error.flatten().formErrors,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createWorkspace({
        name,
        slug,
        timezone,
      });

      if (!result.success && result.errors) {
        setErrors(result.errors);
        setIsSubmitting(false);
        return;
      }

      // Success: redirect to dashboard
      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrors({
        general: [
          "An unexpected error occurred while creating your workspace. Please try again.",
        ],
      });
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="glass-card border-border/70 rounded-3xl p-6 shadow-2xl sm:p-8">
      <CardHeader className="space-y-2 p-0 pb-6">
        <div className="bg-primary/10 text-primary inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
          <Sparkles className="size-3.5" />
          <span>Workspace Setup</span>
        </div>
        <CardTitle className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Create Your Business Workspace
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
          Set up your salon or service studio to start managing staff
          availability and customer appointments.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-5 p-0">
          {errors.general && (
            <div
              role="alert"
              className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-medium transition-all sm:text-sm"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{errors.general[0]}</span>
            </div>
          )}

          {/* Business Name Field */}
          <div className="space-y-2">
            <Label
              htmlFor="name"
              className="text-muted-foreground text-xs font-semibold tracking-wider uppercase"
            >
              Business Name
            </Label>
            <div className="relative">
              <Building2 className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="e.g. Sunrise Salon"
                value={name}
                onChange={handleNameChange}
                aria-invalid={!!errors.name}
                disabled={isSubmitting}
                className="bg-background/80 focus:bg-background h-10 rounded-xl pl-9 transition-all"
                required
              />
            </div>
            {errors.name && (
              <p className="text-destructive text-xs font-medium">
                {errors.name[0]}
              </p>
            )}
          </div>

          {/* Slug Field (Auto-Suggested, Editable) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="slug"
                className="text-muted-foreground text-xs font-semibold tracking-wider uppercase"
              >
                Workspace URL Slug
              </Label>
              {isSlugManuallyEdited && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSlugManuallyEdited(false);
                    setSlug(slugify(name));
                  }}
                  className="text-primary text-[11px] hover:underline"
                >
                  Reset to auto-suggest
                </button>
              )}
            </div>
            <div className="relative">
              <LinkIcon className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
              <Input
                id="slug"
                name="slug"
                type="text"
                placeholder="e.g. sunrise-salon"
                value={slug}
                onChange={handleSlugChange}
                aria-invalid={!!errors.slug}
                disabled={isSubmitting}
                className="bg-background/80 focus:bg-background h-10 rounded-xl pl-9 font-mono text-xs transition-all"
                required
              />
            </div>

            {/* Live URL Preview */}
            <div className="bg-muted/60 text-muted-foreground flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px]">
              <span className="text-muted-foreground/80">Preview:</span>
              <span className="text-primary font-semibold">
                bookease.app/{slug || "your-slug"}
              </span>
            </div>

            {errors.slug ? (
              <p className="text-destructive text-xs font-medium">
                {errors.slug[0]}
              </p>
            ) : (
              <p className="text-muted-foreground text-[11px]">
                3–40 characters: lowercase letters, numbers, and hyphens only.
              </p>
            )}
          </div>

          {/* Timezone Select */}
          <div className="space-y-2">
            <Label
              htmlFor="timezone"
              className="text-muted-foreground text-xs font-semibold tracking-wider uppercase"
            >
              Operating Timezone
            </Label>
            <div className="relative">
              <Globe className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
              <select
                id="timezone"
                name="timezone"
                value={timezone}
                onChange={(e) => {
                  setTimezone(e.target.value);
                  if (errors.timezone)
                    setErrors((prev) => ({ ...prev, timezone: undefined }));
                }}
                disabled={isSubmitting}
                className="border-input bg-background/80 focus:border-ring focus:ring-ring/50 h-10 w-full rounded-xl border pr-4 pl-9 text-xs font-medium transition-colors outline-none focus:ring-3 disabled:opacity-50 sm:text-sm"
              >
                {POPULAR_TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>
            {errors.timezone && (
              <p className="text-destructive text-xs font-medium">
                {errors.timezone[0]}
              </p>
            )}
            <p className="text-muted-foreground text-[11px]">
              Staff shifts and appointment slots will calculate based on this
              timezone.
            </p>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="shadow-primary/25 hover:shadow-primary/35 mt-2 h-11 w-full gap-2 rounded-xl font-bold shadow-md transition-all hover:shadow-lg active:scale-[0.99]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Creating workspace...</span>
              </>
            ) : (
              <>
                <span>Create Workspace & Continue</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </CardContent>

        <CardFooter className="border-border/40 mt-6 justify-center border-t p-0 pt-6">
          <p className="text-muted-foreground text-xs">
            Signed in as{" "}
            <span className="text-foreground font-semibold">{user.email}</span>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
