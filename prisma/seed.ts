import { db } from "../src/lib/db";
import { Role } from "./generated/client";

async function main() {
  console.log("Seeding database...");

  // 1. Demo Tenant: Sunrise Salon
  const tenant = await db.tenant.upsert({
    where: { slug: "demo-salon" },
    update: {
      name: "Sunrise Salon",
      timezone: "Asia/Colombo",
    },
    create: {
      name: "Sunrise Salon",
      slug: "demo-salon",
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

  // 4. Services (4 services, upserted by name so re-runs stay safe with existing bookings)
  const demoServices = [
    {
      name: "Signature Haircut",
      durationMin: 45,
      bufferMin: 15,
      priceCents: 250000, // Rs. 2500.00
    },
    {
      name: "Hair Colour & Gloss",
      durationMin: 90,
      bufferMin: 15,
      priceCents: 650000, // Rs. 6500.00
    },
    {
      name: "Express Trim",
      durationMin: 20,
      bufferMin: 10,
      priceCents: 120000, // Rs. 1200.00
    },
    {
      name: "Deep Conditioning Spa",
      durationMin: 60,
      bufferMin: 15,
      priceCents: 400000, // Rs. 4000.00
    },
  ];

  for (const svc of demoServices) {
    const existingService = await db.service.findFirst({
      where: { tenantId: tenant.id, name: svc.name },
    });

    if (existingService) {
      await db.service.update({
        where: { id: existingService.id },
        data: { ...svc, active: true },
      });
    } else {
      await db.service.create({
        data: { tenantId: tenant.id, ...svc, active: true },
      });
    }
  }
  console.log(
    `Services: ${demoServices.map((s) => `${s.name} (${s.durationMin}m)`).join(", ")}`
  );

  // 5. Monday-Saturday 09:00 - 17:00 availability for owner (and staff)
  // 09:00 = 9 * 60 = 540 min from midnight
  // 17:00 = 17 * 60 = 1020 min from midnight
  const weekdays = [1, 2, 3, 4, 5, 6]; // Mon, Tue, Wed, Thu, Fri, Sat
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
    `Availability: Mon-Sat 09:00-17:00 (540-1020 min) for owner and staff`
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
