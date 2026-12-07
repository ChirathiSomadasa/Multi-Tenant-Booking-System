"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Clock,
  AlertCircle,
  X,
  Layers,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createServiceAction,
  updateServiceAction,
  deleteServiceAction,
} from "@/app/actions/services";
import type { Service } from "@/../prisma/generated/client";

interface ServicesManagerProps {
  initialServices: Service[];
  isOwner: boolean;
  tenantName: string;
}

interface FormState {
  name: string;
  durationMin: number | string;
  bufferMin: number | string;
  price: number | string;
}

const defaultFormState: FormState = {
  name: "",
  durationMin: 30,
  bufferMin: 0,
  price: 25,
};

export function ServicesManager({
  initialServices,
  isOwner,
  tenantName,
}: ServicesManagerProps) {
  const router = useRouter();
  const services = initialServices;
  const [isAdding, setIsAdding] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [formData, setFormData] = React.useState<FormState>(defaultFormState);
  const [errors, setErrors] = React.useState<Record<string, string[]>>({});
  const [generalMessage, setGeneralMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleStartAdd() {
    setFormData(defaultFormState);
    setErrors({});
    setEditingId(null);
    setDeletingId(null);
    setIsAdding(true);
    setGeneralMessage(null);
  }

  function handleStartEdit(service: Service) {
    setFormData({
      name: service.name,
      durationMin: service.durationMin,
      bufferMin: service.bufferMin,
      price: (service.priceCents / 100).toFixed(2),
    });
    setErrors({});
    setIsAdding(false);
    setDeletingId(null);
    setEditingId(service.id);
    setGeneralMessage(null);
  }

  function handleCancel() {
    setIsAdding(false);
    setEditingId(null);
    setDeletingId(null);
    setErrors({});
    setFormData(defaultFormState);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setGeneralMessage(null);
    setIsSubmitting(true);

    const res = await createServiceAction({
      name: formData.name,
      durationMin: Number(formData.durationMin),
      bufferMin: Number(formData.bufferMin),
      price: Number(formData.price),
    });

    setIsSubmitting(false);

    if (!res.success) {
      if (res.errors) setErrors(res.errors);
      return;
    }

    setIsAdding(false);
    setFormData(defaultFormState);
    router.refresh();
    setGeneralMessage({
      type: "success",
      text: "Service created successfully.",
    });
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;

    setErrors({});
    setGeneralMessage(null);
    setIsSubmitting(true);

    const res = await updateServiceAction({
      id: editingId,
      name: formData.name,
      durationMin: Number(formData.durationMin),
      bufferMin: Number(formData.bufferMin),
      price: Number(formData.price),
    });

    setIsSubmitting(false);

    if (!res.success) {
      if (res.errors) setErrors(res.errors);
      return;
    }

    setEditingId(null);
    setFormData(defaultFormState);
    router.refresh();
    setGeneralMessage({
      type: "success",
      text: "Service updated successfully.",
    });
  }

  async function handleDeleteConfirm(id: string) {
    setErrors({});
    setGeneralMessage(null);
    setIsSubmitting(true);

    const res = await deleteServiceAction(id);
    setIsSubmitting(false);

    if (!res.success) {
      setGeneralMessage({
        type: "error",
        text: res.errors?.general?.[0] || "Failed to delete service.",
      });
      setDeletingId(null);
      return;
    }

    setDeletingId(null);
    router.refresh();
    setGeneralMessage({
      type: "success",
      text: "Service removed successfully.",
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
            Services
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage appointment offerings, durations, and pricing for{" "}
            <span className="text-foreground font-medium">{tenantName}</span>.
          </p>
        </div>

        {isOwner && !isAdding && !editingId && (
          <Button
            onClick={handleStartAdd}
            className="h-9 w-fit gap-2 rounded-xl font-semibold"
          >
            <Plus className="size-4" />
            <span>Add Service</span>
          </Button>
        )}
      </div>

      {/* Staff read-only notice */}
      {!isOwner && (
        <div className="border-border bg-muted/40 text-muted-foreground flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs">
          <ShieldAlert className="size-4 shrink-0 text-amber-600" />
          <span>
            Staff view: You have read-only access. Only workspace owners can
            create, edit, or delete services.
          </span>
        </div>
      )}

      {/* Alert Messages */}
      {generalMessage && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            generalMessage.type === "success"
              ? "border-primary/30 bg-accent text-accent-foreground"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{generalMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setGeneralMessage(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/5"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Add Service Panel */}
      {isOwner && isAdding && (
        <div className="border-primary/40 bg-card rounded-2xl border p-6 shadow-xs">
          <div className="mb-5">
            <h2 className="text-lg font-semibold tracking-tight">
              Add New Service
            </h2>
            <p className="text-muted-foreground text-xs">
              Define the name, duration, clean-up buffer, and cost for this
              service.
            </p>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            {errors.general && (
              <p className="text-destructive text-xs font-semibold">
                {errors.general[0]}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="service-name">Service Name *</Label>
                <Input
                  id="service-name"
                  placeholder="e.g. Signature Haircut, Consultation"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="rounded-xl"
                  required
                />
                {errors.name && (
                  <p className="text-destructive text-xs">{errors.name[0]}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="service-duration">Duration (Minutes) *</Label>
                <Input
                  id="service-duration"
                  type="number"
                  min={5}
                  max={480}
                  value={formData.durationMin}
                  onChange={(e) =>
                    setFormData({ ...formData, durationMin: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="rounded-xl"
                  required
                />
                <p className="text-muted-foreground text-[11px]">
                  Between 5 and 480 minutes (8 hours)
                </p>
                {errors.durationMin && (
                  <p className="text-destructive text-xs">
                    {errors.durationMin[0]}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="service-buffer">Buffer Time (Minutes)</Label>
                <Input
                  id="service-buffer"
                  type="number"
                  min={0}
                  max={120}
                  value={formData.bufferMin}
                  onChange={(e) =>
                    setFormData({ ...formData, bufferMin: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="rounded-xl"
                />
                <p className="text-muted-foreground text-[11px]">
                  Rest or cleanup period between bookings (0 - 120 min)
                </p>
                {errors.bufferMin && (
                  <p className="text-destructive text-xs">
                    {errors.bufferMin[0]}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="service-price">Price ($) *</Label>
                <Input
                  id="service-price"
                  type="number"
                  step="0.01"
                  min={0}
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="rounded-xl"
                  required
                />
                <p className="text-muted-foreground text-[11px]">
                  Standard fee in currency units (stored as cents in database)
                </p>
                {errors.price && (
                  <p className="text-destructive text-xs">{errors.price[0]}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Service"
                )}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Service Panel */}
      {isOwner && editingId && (
        <div className="border-primary/40 bg-card rounded-2xl border p-6 shadow-xs">
          <div className="mb-5">
            <h2 className="text-lg font-semibold tracking-tight">
              Edit Service
            </h2>
            <p className="text-muted-foreground text-xs">
              Update service details and pricing.
            </p>
          </div>
          <form onSubmit={handleUpdate} className="space-y-4">
            {errors.general && (
              <p className="text-destructive text-xs font-semibold">
                {errors.general[0]}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-service-name">Service Name *</Label>
                <Input
                  id="edit-service-name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="rounded-xl"
                  required
                />
                {errors.name && (
                  <p className="text-destructive text-xs">{errors.name[0]}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-service-duration">
                  Duration (Minutes) *
                </Label>
                <Input
                  id="edit-service-duration"
                  type="number"
                  min={5}
                  max={480}
                  value={formData.durationMin}
                  onChange={(e) =>
                    setFormData({ ...formData, durationMin: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="rounded-xl"
                  required
                />
                {errors.durationMin && (
                  <p className="text-destructive text-xs">
                    {errors.durationMin[0]}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-service-buffer">
                  Buffer Time (Minutes)
                </Label>
                <Input
                  id="edit-service-buffer"
                  type="number"
                  min={0}
                  max={120}
                  value={formData.bufferMin}
                  onChange={(e) =>
                    setFormData({ ...formData, bufferMin: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="rounded-xl"
                />
                {errors.bufferMin && (
                  <p className="text-destructive text-xs">
                    {errors.bufferMin[0]}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-service-price">Price ($) *</Label>
                <Input
                  id="edit-service-price"
                  type="number"
                  step="0.01"
                  min={0}
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  disabled={isSubmitting}
                  className="rounded-xl"
                  required
                />
                {errors.price && (
                  <p className="text-destructive text-xs">{errors.price[0]}</p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Banner */}
      {isOwner && deletingId && (
        <div className="border-destructive/40 bg-destructive/5 flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h3 className="text-destructive text-sm font-semibold">
              Confirm Service Deletion
            </h3>
            <p className="text-muted-foreground text-xs">
              This service will be marked inactive and removed from public
              booking. Existing customer bookings will be preserved.
            </p>
          </div>
          <div className="flex shrink-0 gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeletingId(null)}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDeleteConfirm(deletingId)}
              disabled={isSubmitting}
              className="rounded-xl font-semibold"
            >
              {isSubmitting ? "Deleting..." : "Delete Service"}
            </Button>
          </div>
        </div>
      )}

      {/* Services Table / List */}
      {services.length === 0 ? (
        <div className="border-border bg-card flex flex-col items-center justify-center rounded-2xl border border-dashed py-14 text-center">
          <div className="bg-muted text-muted-foreground mb-3 flex size-11 items-center justify-center rounded-xl">
            <Layers className="size-5" />
          </div>
          <h3 className="text-base font-semibold">No services yet</h3>
          <p className="text-muted-foreground mt-1 max-w-sm text-xs">
            {isOwner
              ? "Get started by adding your first service (e.g. Haircut, Massage, Consulting Session)."
              : "No services have been configured for this workspace yet."}
          </p>
          {isOwner && !isAdding && (
            <Button
              size="sm"
              onClick={handleStartAdd}
              className="mt-4 gap-1.5 rounded-xl font-semibold"
            >
              <Plus className="size-4" />
              <span>Add Your First Service</span>
            </Button>
          )}
        </div>
      ) : (
        <div className="border-border bg-card overflow-hidden rounded-2xl border shadow-2xs">
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-border bg-muted/35 text-muted-foreground border-b text-xs font-medium">
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Duration</th>
                  <th className="px-5 py-3">Buffer</th>
                  <th className="px-5 py-3">Price</th>
                  {isOwner && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {services.map((service) => (
                  <tr
                    key={service.id}
                    className="hover:bg-muted/25 transition-colors"
                  >
                    <td className="text-foreground px-5 py-4 font-medium">
                      {service.name}
                    </td>
                    <td className="text-muted-foreground px-5 py-4 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="text-primary size-3.5" />
                        <span>{service.durationMin} mins</span>
                      </span>
                    </td>
                    <td className="text-muted-foreground px-5 py-4 text-xs tabular-nums">
                      {service.bufferMin > 0
                        ? `+${service.bufferMin}m`
                        : "None"}
                    </td>
                    <td className="text-foreground px-5 py-4 font-semibold tabular-nums">
                      ${(service.priceCents / 100).toFixed(2)}
                    </td>
                    {isOwner && (
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStartEdit(service)}
                            className="h-8 gap-1 rounded-lg text-xs"
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingId(null);
                              setIsAdding(false);
                              setDeletingId(service.id);
                            }}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 gap-1 rounded-lg text-xs"
                          >
                            <Trash2 className="size-3.5" />
                            <span>Delete</span>
                          </Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked List */}
          <div className="divide-border divide-y sm:hidden">
            {services.map((service) => (
              <div key={service.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-foreground font-semibold">
                    {service.name}
                  </span>
                  <span className="text-primary font-semibold tabular-nums">
                    ${(service.priceCents / 100).toFixed(2)}
                  </span>
                </div>
                <div className="text-muted-foreground flex items-center gap-3 text-xs tabular-nums">
                  <span>{service.durationMin} mins</span>
                  <span>·</span>
                  <span>
                    {service.bufferMin > 0
                      ? `+${service.bufferMin}m buffer`
                      : "No buffer"}
                  </span>
                </div>
                {isOwner && (
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStartEdit(service)}
                      className="h-8 gap-1 rounded-lg text-xs"
                    >
                      <Pencil className="size-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingId(null);
                        setIsAdding(false);
                        setDeletingId(service.id);
                      }}
                      className="text-destructive hover:bg-destructive/10 h-8 gap-1 rounded-lg text-xs"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete</span>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
