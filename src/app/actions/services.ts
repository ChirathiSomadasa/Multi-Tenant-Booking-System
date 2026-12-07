"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/tenant";
import {
  createService,
  updateService,
  deleteService,
} from "@/lib/services";
import {
  serviceFormSchema,
  updateServiceFormSchema,
  deleteServiceIdSchema,
  type ServiceFormInput,
  type UpdateServiceFormInput,
} from "@/lib/validators/service";

export interface ServiceActionResult {
  success: boolean;
  errors?: {
    name?: string[];
    durationMin?: string[];
    bufferMin?: string[];
    price?: string[];
    id?: string[];
    general?: string[];
  };
}

/**
 * Server Action to create a new service.
 * Enforces authenticated tenant membership and OWNER role authorization.
 */
export async function createServiceAction(
  input: ServiceFormInput
): Promise<ServiceActionResult> {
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
            : "Unauthorized: Owner role required to create services.",
        ],
      },
    };
  }

  const validation = serviceFormSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      errors: validation.error.flatten().fieldErrors,
    };
  }

  const { name, durationMin, bufferMin, price } = validation.data;
  const priceCents = Math.round(price * 100);

  try {
    await createService(tenantId, {
      name,
      durationMin,
      bufferMin,
      priceCents,
    });

    revalidatePath("/dashboard/services");

    return {
      success: true,
    };
  } catch (err) {
    console.error("Failed to create service:", err);
    return {
      success: false,
      errors: {
        general: ["An unexpected error occurred while creating the service."],
      },
    };
  }
}

/**
 * Server Action to update an existing service.
 * Enforces authenticated tenant membership, OWNER role authorization, and tenant isolation.
 */
export async function updateServiceAction(
  input: UpdateServiceFormInput
): Promise<ServiceActionResult> {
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
            : "Unauthorized: Owner role required to update services.",
        ],
      },
    };
  }

  const validation = updateServiceFormSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      errors: validation.error.flatten().fieldErrors,
    };
  }

  const { id, name, durationMin, bufferMin, price } = validation.data;
  const priceCents = Math.round(price * 100);

  try {
    const updated = await updateService(tenantId, id, {
      name,
      durationMin,
      bufferMin,
      priceCents,
    });

    if (!updated) {
      return {
        success: false,
        errors: {
          general: ["Service not found or unauthorized."],
        },
      };
    }

    revalidatePath("/dashboard/services");

    return {
      success: true,
    };
  } catch (err) {
    console.error("Failed to update service:", err);
    return {
      success: false,
      errors: {
        general: ["An unexpected error occurred while updating the service."],
      },
    };
  }
}

/**
 * Server Action to soft-delete an existing service (marks active = false).
 * Enforces authenticated tenant membership, OWNER role authorization, and tenant isolation.
 */
export async function deleteServiceAction(
  id: string
): Promise<ServiceActionResult> {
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
            : "Unauthorized: Owner role required to delete services.",
        ],
      },
    };
  }

  const idValidation = deleteServiceIdSchema.safeParse(id);
  if (!idValidation.success) {
    return {
      success: false,
      errors: {
        general: [
          idValidation.error.issues[0]?.message ??
            "Invalid service ID provided.",
        ],
      },
    };
  }

  try {
    const deleted = await deleteService(tenantId, idValidation.data);

    if (!deleted) {
      return {
        success: false,
        errors: {
          general: ["Service not found or unauthorized."],
        },
      };
    }

    revalidatePath("/dashboard/services");

    return {
      success: true,
    };
  } catch (err) {
    console.error("Failed to delete service:", err);
    return {
      success: false,
      errors: {
        general: ["An unexpected error occurred while deleting the service."],
      },
    };
  }
}
