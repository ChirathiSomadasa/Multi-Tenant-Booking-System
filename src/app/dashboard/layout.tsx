import * as React from "react";
import { requireSession } from "@/lib/session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();

  return (
    <DashboardShell userEmail={session.user.email}>{children}</DashboardShell>
  );
}
