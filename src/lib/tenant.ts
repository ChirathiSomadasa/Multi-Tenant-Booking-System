import { redirect } from "next/navigation";
// Import Role and the Tenant type the same way your other files import Prisma types
// (open src/lib/db.ts to see the generated-client path).
import { Role, type Tenant } from "../../prisma/generated/client";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";

export interface TenantContext {
  userId: string;
  tenantId: string;
  membershipId: string;
  role: Role;
  tenant: Tenant;
}

export async function requireTenantMember(): Promise<TenantContext> {
  // Redirects to /login when logged out. Check what requireSession returns:
  // hover over it in VS Code. Adjust session.user.id if the shape differs.
  const session = await requireSession();
  const userId = session.user.id;

  // The tenant comes ONLY from the database, never from the URL, form or headers.
  const membership = await db.membership.findFirst({
    where: { userId },
    include: { tenant: true },
    // TODO (later): if a user can belong to several tenants, read an
    // "active tenant" choice here. For now the oldest workspace wins,
    // so the result is stable between requests.
    orderBy: { tenant: { createdAt: "asc" } },
  });

  if (!membership) redirect("/onboarding");

  return {
    userId,
    tenantId: membership.tenantId,
    membershipId: membership.id,
    role: membership.role,
    tenant: membership.tenant,
  };
}

// Pages redirect, but actions that change data should THROW when forbidden,
// so a blocked attempt is loud and easy to test.
export async function requireOwner(): Promise<TenantContext> {
  const ctx = await requireTenantMember();
  if (ctx.role !== Role.OWNER) {
    throw new Error("Forbidden: owner role required");
  }
  return ctx;
}
