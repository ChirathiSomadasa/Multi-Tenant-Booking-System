"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { signupSchema } from "@/lib/validations/auth";
import { signUp, signIn } from "@/lib/auth-client";

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  general?: string;
}

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [isLoading, setIsLoading] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    const result = signupSchema.safeParse({ name, email, password });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await signUp.email({
        name: result.data.name,
        email: result.data.email,
        password: result.data.password,
        callbackURL: "/onboarding",
      });

      if (error) {
        setErrors({
          general:
            error.message ||
            "Unable to create account. Please check your details and try again.",
        });
        setIsLoading(false);
        return;
      }

      router.push("/onboarding");
      router.refresh();
    } catch {
      setErrors({
        general: "An unexpected error occurred. Please try again.",
      });
      setIsLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setIsGoogleLoading(true);
    setErrors({});
    try {
      const response = await signIn.social({
        provider: "google",
        callbackURL: "/onboarding",
      });

      if (response?.error) {
        setErrors({
          general:
            response.error.message ||
            "Unable to sign up with Google. Please verify Google OAuth setup.",
        });
        setIsGoogleLoading(false);
      }
    } catch {
      setErrors({
        general:
          "Unable to connect to Google authentication. Please try again.",
      });
      setIsGoogleLoading(false);
    }
  }

  return (
    <Card className="glass-card border-border/60 w-full overflow-hidden rounded-2xl shadow-2xl backdrop-blur-xl transition-all">
      <CardHeader className="space-y-1.5 pb-6">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Create an account
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
          Enter your details below to set up your multi-tenant workspace
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          {errors.general && (
            <div
              role="alert"
              className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-medium transition-all sm:text-sm"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{errors.general}</span>
            </div>
          )}

          {/* Google Sign Up Button */}
          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignUp}
            disabled={isLoading || isGoogleLoading}
            className="border-border/80 hover:bg-muted/50 h-10 w-full gap-2.5 rounded-xl font-medium transition-all"
          >
            {isGoogleLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <svg className="size-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
            )}
            <span>Sign up with Google</span>
          </Button>

          {/* Divider */}
          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <span className="border-border/60 w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card text-muted-foreground px-2 font-medium">
                Or continue with email
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="name"
              className="text-muted-foreground text-xs font-semibold tracking-wider uppercase"
            >
              Full Name
            </Label>
            <div className="relative">
              <User className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="Jane Doe"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name)
                    setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={!!errors.name}
                disabled={isLoading || isGoogleLoading}
                className="bg-background/80 focus:bg-background h-10 rounded-xl pl-9 transition-all"
              />
            </div>
            {errors.name && (
              <p className="text-destructive text-xs font-medium">
                {errors.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-muted-foreground text-xs font-semibold tracking-wider uppercase"
            >
              Email Address
            </Label>
            <div className="relative">
              <Mail className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="jane@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email)
                    setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={!!errors.email}
                disabled={isLoading || isGoogleLoading}
                className="bg-background/80 focus:bg-background h-10 rounded-xl pl-9 transition-all"
              />
            </div>
            {errors.email && (
              <p className="text-destructive text-xs font-medium">
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-muted-foreground text-xs font-semibold tracking-wider uppercase"
            >
              Password
            </Label>
            <div className="relative">
              <Lock className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password)
                    setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                aria-invalid={!!errors.password}
                disabled={isLoading || isGoogleLoading}
                className="bg-background/80 focus:bg-background h-10 rounded-xl pl-9 transition-all"
              />
            </div>
            {errors.password ? (
              <p className="text-destructive text-xs font-medium">
                {errors.password}
              </p>
            ) : (
              <p className="text-muted-foreground text-[11px]">
                Must be at least 8 characters long
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="shadow-primary/20 hover:shadow-primary/30 mt-2 h-10 w-full gap-2 rounded-xl font-semibold shadow-md transition-all hover:shadow-lg active:scale-[0.99]"
            disabled={isLoading || isGoogleLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create account with Email</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </CardContent>

        <CardFooter className="border-border/50 bg-muted/30 justify-center border-t py-4">
          <p className="text-muted-foreground text-center text-xs sm:text-sm">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-primary font-semibold underline-offset-4 hover:underline"
            >
              Log in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
