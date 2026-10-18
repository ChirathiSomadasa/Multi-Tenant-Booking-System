"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";

interface SignOutButtonProps extends React.ComponentProps<typeof Button> {
  callbackUrl?: string;
}

export function SignOutButton({
  children = "Sign out",
  callbackUrl = "/login",
  variant = "outline",
  disabled,
  ...props
}: SignOutButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = React.useState(false);

  async function handleSignOut() {
    setIsPending(true);
    try {
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push(callbackUrl);
            router.refresh();
          },
        },
      });
      // Fallback in case fetchOptions hook isn't fired
      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      console.error("Sign out error:", err);
      setIsPending(false);
    }
  }

  return (
    <Button
      variant={variant}
      disabled={disabled || isPending}
      onClick={handleSignOut}
      {...props}
    >
      {isPending ? "Signing out..." : children}
    </Button>
  );
}
