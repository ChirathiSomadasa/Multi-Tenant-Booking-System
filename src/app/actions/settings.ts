"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireOwner, requireTenantMember } from "@/lib/tenant";
import {
  updateWorkspaceSettings,
  saveMemberAvailability,
} from "@/lib/settings";
import {
  updateWorkspaceSchema,
  weeklyAvailabilitySchema,
  type UpdateWorkspaceInput,
  type WeeklyAvailabilityInput,
} from "@/lib/validators/settings";

export interface WorkspaceActionResult {
  success: boolean;
  errors?: {
    name?: string[];
    timezone?: string[];
    general?: string[];
  };
}

export interface AvailabilityActionResult {
  success: boolean;
  errors?: {
    ranges?: string[];
    general?: string[];
  };
}

/**
 * Server Action to update workspace business name and timezone.
 * OWNER-only permission required.
 */
export async function updateWorkspaceAction(
  input: UpdateWorkspaceInput
): Promise<WorkspaceActionResult> {
  let tenantId: string;
  try {
    const ctx = await requireOwner();
    tenantId = ctx.tenantId;
  } catch (err) {
    return {
      success: false,
      errors: {
        general: [
          err instanceof Error
            ? err.message
            : "Unauthorized: Owner role required to update workspace settings.",
        ],
      },
    };
  }

  const validation = updateWorkspaceSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      errors: validation.error.flatten().fieldErrors,
    };
  }

  try {
    await updateWorkspaceSettings(tenantId, validation.data);

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");

    return {
      success: true,
    };
  } catch (err) {
    console.error("Failed to update workspace settings:", err);
    return {
      success: false,
      errors: {
        general: [
          "An unexpected error occurred while updating workspace settings.",
        ],
      },
    };
  }
}

/**
 * Server Action to save weekly recurring availability hours for the current user's membership.
 * Enforces tenant membership and updates the membership within an atomic transaction.
 */
export async function saveAvailabilityAction(input: {
  ranges: WeeklyAvailabilityInput;
}): Promise<AvailabilityActionResult> {
  let tenantId: string;
  let membershipId: string;

  try {
    const ctx = await requireTenantMember();
    tenantId = ctx.tenantId;
    membershipId = ctx.membershipId;
  } catch (err) {
    return {
      success: false,
      errors: {
        general: [
          err instanceof Error
            ? err.message
            : "Unauthorized: You must be a member of the workspace.",
        ],
      },
    };
  }

  const validation = z
    .object({ ranges: weeklyAvailabilitySchema })
    .safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      errors: {
        ranges: validation.error.issues.map((issue) => issue.message),
      },
    };
  }

  try {
    await saveMemberAvailability(
      tenantId,
      membershipId,
      validation.data.ranges
    );

    revalidatePath("/dashboard/settings");

    return {
      success: true,
    };
  } catch (err) {
    console.error("Failed to save member availability:", err);
    return {
      success: false,
      errors: {
        general: [
          "An unexpected error occurred while saving availability hours.",
        ],
      },
    };
  }
}
