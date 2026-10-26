import * as React from "react";
import { requireTenantMember } from "@/lib/tenant";
import { listServices } from "@/lib/services";
import { ServicesManager } from "./services-manager";
import { Role } from "@/../prisma/generated/client";

export const instant = false;

export default async function ServicesPage() {
  const { tenantId, role, tenant } = await requireTenantMember();
  const services = await listServices(tenantId);

  return (
    <ServicesManager
      initialServices={services}
      isOwner={role === Role.OWNER}
      tenantName={tenant.name}
    />
  );
}
