import { redirect } from "next/navigation";
// TODO: import Role from your generated Prisma client (check how other files import it)
// TODO: import your Prisma client (check the name in src/lib, e.g. prisma.ts)
// TODO: import requireSession from "@/lib/session"

export async function requireTenantMember() {
  // 1. Get the session with requireSession() (it redirects to /login if logged out).
  // 2. Find the user's membership in the database:
  //      where: userId = the session's user id
  //      include: the tenant
  // 3. If there is no membership, redirect("/onboarding").
  // 4. Return { userId, tenantId, role, tenant }.
  //
  // NOTE: a user may belong to several tenants in future. For now take the first one
  // and leave a comment where an "active tenant" choice will go later.
}

export async function requireOwner() {
  // 1. Call requireTenantMember().
  // 2. If role is not Role.OWNER, stop (redirect to /dashboard or throw an error).
  // 3. Return the same object.
}
