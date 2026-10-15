import { db } from "../src/lib/db";
import { Role } from "./generated/client";

async function main() {
  console.log("Seeding database...");

  // 1. Tenant: Sunrise Salon
  const tenant = await db.tenant.upsert({
    where: { slug: "sunrise-salon" },
    update: {
      name: "Sunrise Salon",
      timezone: "Asia/Colombo",
    },
    create: {
      name: "Sunrise Salon",
      slug: "sunrise-salon",
      timezone: "Asia/Colombo",
    },
  });
  console.log(`Tenant: ${tenant.name} (${tenant.slug})`);

  // 2. Users (Owner & Staff)
  const ownerUser = await db.user.upsert({
    where: { email: "demo@example.com" },
    update: { name: "Demo Owner" },
    create: {
      email: "demo@example.com",
      name: "Demo Owner",
    },
  });

  const staffUser = await db.user.upsert({
    where: { email: "staff@example.com" },
    update: { name: "Sarah Staff" },
    create: {
      email: "staff@example.com",
      name: "Sarah Staff",
    },
  });
  console.log(`Users: ${ownerUser.email}, ${staffUser.email}`);

  // 3. Memberships
  const ownerMembership = await db.membership.upsert({
    where: {
      userId_tenantId: {
        userId: ownerUser.id,
        tenantId: tenant.id,
      },
    },
    update: { role: Role.OWNER },
    create: {
      userId: ownerUser.id,
      tenantId: tenant.id,
      role: Role.OWNER,
    },
  });

  const staffMembership = await db.membership.upsert({
    where: {
      userId_tenantId: {
        userId: staffUser.id,
        tenantId: tenant.id,
      },
    },
    update: { role: Role.STAFF },
    create: {
      userId: staffUser.id,
      tenantId: tenant.id,
      role: Role.STAFF,
    },
  });
  console.log(` Memberships created for Owner and Staff`);

  // 4. Services (Haircut 45m, Colour 90m, Trim 20m)
  // Delete existing services for this tenant to ensure a clean idempotent state
  await db.service.deleteMany({
    where: { tenantId: tenant.id },
  });

  await db.service.createMany({
    data: [
      {
        tenantId: tenant.id,
        name: "Haircut",
        durationMin: 45,
        bufferMin: 15,
        priceCents: 3500, // $35.00
        active: true,
      },
      {
        tenantId: tenant.id,
        name: "Colour",
        durationMin: 90,
        bufferMin: 15,
        priceCents: 8500, // $85.00
        active: true,
      },
      {
        tenantId: tenant.id,
        name: "Trim",
        durationMin: 20,
        bufferMin: 10,
        priceCents: 2000, // $20.00
        active: true,
      },
    ],
  });
  console.log(`Services: Haircut (45m), Colour (90m), Trim (20m)`);

  // 5. Monday-Friday 09:00 - 17:00 availability for both staff
  // 09:00 = 9 * 60 = 540 min from midnight
  // 17:00 = 17 * 60 = 1020 min from midnight
  const weekdays = [1, 2, 3, 4, 5]; // Mon, Tue, Wed, Thu, Fri
  const membershipIds = [ownerMembership.id, staffMembership.id];

  await db.availability.deleteMany({
    where: { membershipId: { in: membershipIds } },
  });

  const availabilityData = membershipIds.flatMap((membershipId) =>
    weekdays.map((dayOfWeek) => ({
      membershipId,
      dayOfWeek,
      startMinute: 540,
      endMinute: 1020,
    }))
  );

  await db.availability.createMany({
    data: availabilityData,
  });
  console.log(
    `Availability: Mon-Fri 09:00-17:00 (540-1020 min) for both staff`
  );

  // 6. Customer
  const customer = await db.customer.upsert({
    where: {
      tenantId_email: {
        tenantId: tenant.id,
        email: "customer@example.com",
      },
    },
    update: {
      name: "John Customer",
      phone: "+94771234567",
    },
    create: {
      tenantId: tenant.id,
      name: "John Customer",
      email: "customer@example.com",
      phone: "+94771234567",
    },
  });
  console.log(`Customer: ${customer.name} (${customer.email})`);

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
