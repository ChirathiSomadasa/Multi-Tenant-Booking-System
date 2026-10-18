"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, AlertCircle, Loader2, ArrowRight } from "lucide-react";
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
import { loginSchema } from "@/lib/validations/auth";
import { signIn } from "@/lib/auth-client";

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await signIn.email({
        email: result.data.email,
        password: result.data.password,
        callbackURL: "/dashboard",
      });

      if (error) {
        setErrors({
          general:
            "Invalid email or password. Please check your credentials and try again.",
        });
        setIsLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrors({
        general:
          "Invalid email or password. Please check your credentials and try again.",
      });
      setIsLoading(false);
    }
  }

  return (
    <Card className="glass-card border-border/60 w-full overflow-hidden rounded-2xl shadow-2xl backdrop-blur-xl transition-all">
      <CardHeader className="space-y-1.5 pb-6">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Welcome back
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
          Sign in with your email and password to access your dashboard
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
                placeholder="name@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email)
                    setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={!!errors.email}
                disabled={isLoading}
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
            <div className="flex items-center justify-between">
              <Label
                htmlFor="password"
                className="text-muted-foreground text-xs font-semibold tracking-wider uppercase"
              >
                Password
              </Label>
            </div>
            <div className="relative">
              <Lock className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password)
                    setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                aria-invalid={!!errors.password}
                disabled={isLoading}
                className="bg-background/80 focus:bg-background h-10 rounded-xl pl-9 transition-all"
              />
            </div>
            {errors.password && (
              <p className="text-destructive text-xs font-medium">
                {errors.password}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="shadow-primary/20 hover:shadow-primary/30 mt-2 h-10 w-full gap-2 rounded-xl font-semibold shadow-md transition-all hover:shadow-lg active:scale-[0.99]"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </CardContent>

        <CardFooter className="border-border/50 bg-muted/30 justify-center border-t py-4">
          <p className="text-muted-foreground text-center text-xs sm:text-sm">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="text-primary font-semibold underline-offset-4 hover:underline"
            >
              Sign up free
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
