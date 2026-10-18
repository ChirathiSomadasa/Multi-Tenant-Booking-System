import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { SignOutButton } from "@/components/auth/sign-out-button";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader>
          <CardTitle className="text-xl">Dashboard</CardTitle>
          <CardDescription>You are successfully logged in.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">
            Welcome to your Multi-Tenant Booking System dashboard.
          </p>
          <SignOutButton className="w-full" />
        </CardContent>
        <CardFooter className="text-muted-foreground border-t py-3 text-xs">
          Multi-Tenant Booking System
        </CardFooter>
      </Card>
    </div>
  );
}
