import * as React from "react";
import { requireTenantMember } from "@/lib/tenant";
import { getMemberAvailability } from "@/lib/settings";
import { SettingsManager } from "./settings-manager";
import { Role } from "@/../prisma/generated/client";

export const instant = false;

export default async function SettingsPage() {
  const { tenantId, membershipId, role, tenant } = await requireTenantMember();
  const availabilities = await getMemberAvailability(tenantId, membershipId);

  return (
    <SettingsManager
      tenant={{
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        timezone: tenant.timezone,
      }}
      initialAvailabilities={availabilities.map((a) => ({
        id: a.id,
        dayOfWeek: a.dayOfWeek,
        startMinute: a.startMinute,
        endMinute: a.endMinute,
      }))}
      isOwner={role === Role.OWNER}
    />
  );
}
