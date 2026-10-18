import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { cn } from "cn";

export default function OnboardingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader>
          <CardTitle className="text-xl">Welcome to Onboarding</CardTitle>
          <CardDescription>
            Your account has been created successfully.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">
            Complete your profile or explore your dashboard to get started.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "default" }),
                "flex-1 text-center"
              )}
            >
              Go to Dashboard
            </Link>
            <SignOutButton className="flex-1" />
          </div>
        </CardContent>
        <CardFooter className="text-muted-foreground border-t py-3 text-xs">
          Multi-Tenant Booking System
        </CardFooter>
      </Card>
    </div>
  );
}
