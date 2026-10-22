import * as React from "react";

export const instant = false;

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
      <p className="text-muted-foreground text-sm">
        Welcome to your protected booking dashboard.
      </p>
    </div>
  );
}
