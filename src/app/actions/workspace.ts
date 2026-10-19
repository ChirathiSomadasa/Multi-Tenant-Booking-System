"use server";

import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import {
  createWorkspaceSchema,
  type CreateWorkspaceInput,
} from "@/lib/validators/workspace";
import { Prisma, Role } from "@/../prisma/generated/client";

export type CreateWorkspaceResult = {
  success: boolean;
  errors?: {
    name?: string[];
    slug?: string[];
    timezone?: string[];
    general?: string[];
  };
  redirect?: string;
};

export async function createWorkspace(
  input: CreateWorkspaceInput
): Promise<CreateWorkspaceResult> {
  // 1. Require authenticated session
  const session = await requireSession();

  // 2. Validate input with Zod schema
  const validationResult = createWorkspaceSchema.safeParse(input);
  if (!validationResult.success) {
    return {
      success: false,
      errors: validationResult.error.flatten().fieldErrors,
    };
  }

  const { name, slug, timezone } = validationResult.data;

  // 3. Atomically create Tenant and Owner Membership inside a database transaction
  try {
    await db.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name,
          slug,
          timezone,
        },
      });

      await tx.membership.create({
        data: {
          userId: session.user.id,
          tenantId: tenant.id,
          role: Role.OWNER,
        },
      });
    });

    return {
      success: true,
      redirect: "/dashboard",
    };
  } catch (err: unknown) {
    // 4. Handle unique constraint error on slug (P2002)
    if (
      (err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002") ||
      (err as { code?: string })?.code === "P2002"
    ) {
      return {
        success: false,
        errors: {
          slug: ["This slug is already taken. Please choose another one."],
        },
      };
    }

    console.error("Failed to create workspace:", err);
    return {
      success: false,
      errors: {
        general: [
          "An unexpected error occurred while creating your workspace. Please try again.",
        ],
      },
    };
  }
}
