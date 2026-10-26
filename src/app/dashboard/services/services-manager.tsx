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
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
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

  // Form input states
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
      if (res.errors) {
        setErrors(res.errors);
      }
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
      if (res.errors) {
        setErrors(res.errors);
      }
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
      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Services</h1>
          <p className="text-sm text-muted-foreground">
            Manage the appointment offerings, durations, and pricing for{" "}
            <span className="font-semibold text-foreground">{tenantName}</span>.
          </p>
        </div>

        {isOwner && !isAdding && !editingId && (
          <Button onClick={handleStartAdd} className="gap-2">
            <Plus className="size-4" />
            <span>Add Service</span>
          </Button>
        )}
      </div>

      {/* Staff read-only notice */}
      {!isOwner && (
        <div className="flex items-center gap-2.5 rounded-xl border border-muted bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
          <ShieldAlert className="size-4 shrink-0 text-amber-500" />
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
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{generalMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setGeneralMessage(null)}
            className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/5"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Form: Add Service */}
      {isOwner && isAdding && (
        <Card className="border-primary/40 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Add New Service</CardTitle>
            <CardDescription className="text-xs">
              Define the name, duration, clean-up buffer, and cost for this service.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              {errors.general && (
                <p className="text-xs font-semibold text-red-600">
                  {errors.general[0]}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Service Name */}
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
                    required
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500">{errors.name[0]}</p>
                  )}
                </div>

                {/* Duration in Minutes */}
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
                    required
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Between 5 and 480 minutes (8 hours)
                  </p>
                  {errors.durationMin && (
                    <p className="text-xs text-red-500">
                      {errors.durationMin[0]}
                    </p>
                  )}
                </div>

                {/* Buffer in Minutes */}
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
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Rest or cleanup period between bookings (0 - 120 min)
                  </p>
                  {errors.bufferMin && (
                    <p className="text-xs text-red-500">
                      {errors.bufferMin[0]}
                    </p>
                  )}
                </div>

                {/* Price in currency */}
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
                    required
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Standard fee in currency units (stored as cents in database)
                  </p>
                  {errors.price && (
                    <p className="text-xs text-red-500">{errors.price[0]}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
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
          </CardContent>
        </Card>
      )}

      {/* Form: Edit Service */}
      {isOwner && editingId && (
        <Card className="border-primary/40 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Edit Service</CardTitle>
            <CardDescription className="text-xs">
              Update service details and pricing.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdate} className="space-y-4">
              {errors.general && (
                <p className="text-xs font-semibold text-red-600">
                  {errors.general[0]}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Service Name */}
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="edit-service-name">Service Name *</Label>
                  <Input
                    id="edit-service-name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    disabled={isSubmitting}
                    required
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500">{errors.name[0]}</p>
                  )}
                </div>

                {/* Duration in Minutes */}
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
                    required
                  />
                  {errors.durationMin && (
                    <p className="text-xs text-red-500">
                      {errors.durationMin[0]}
                    </p>
                  )}
                </div>

                {/* Buffer in Minutes */}
                <div className="space-y-1.5">
                  <Label htmlFor="edit-service-buffer">Buffer Time (Minutes)</Label>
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
                  />
                  {errors.bufferMin && (
                    <p className="text-xs text-red-500">
                      {errors.bufferMin[0]}
                    </p>
                  )}
                </div>

                {/* Price */}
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
                    required
                  />
                  {errors.price && (
                    <p className="text-xs text-red-500">{errors.price[0]}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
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
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Box */}
      {isOwner && deletingId && (
        <Card className="border-red-500/40 bg-red-500/5">
          <CardHeader>
            <CardTitle className="text-base text-red-700 dark:text-red-400">
              Confirm Service Deletion
            </CardTitle>
            <CardDescription className="text-xs">
              Are you sure you want to delete this service? It will be marked
              inactive and removed from public booking. Existing customer bookings
              will be preserved.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeletingId(null)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDeleteConfirm(deletingId)}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Deleting..." : "Delete Service"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Services List / Table */}
      {services.length === 0 ? (
        <Card className="border-dashed py-12 text-center">
          <CardContent className="flex flex-col items-center justify-center space-y-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Layers className="size-6" />
            </div>
            <h3 className="text-base font-bold">No services yet</h3>
            <p className="max-w-sm text-xs text-muted-foreground">
              {isOwner
                ? "Get started by adding your first service (e.g. Haircut, Massage, Consulting Session)."
                : "No services have been configured for this workspace yet."}
            </p>
            {isOwner && !isAdding && (
              <Button size="sm" onClick={handleStartAdd} className="mt-2 gap-1.5">
                <Plus className="size-4" />
                <span>Add Your First Service</span>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Card
              key={service.id}
              className="flex flex-col justify-between border-border/80 transition-shadow hover:shadow-sm"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base font-bold leading-tight text-foreground">
                    {service.name}
                  </CardTitle>
                  <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary shrink-0">
                    ${(service.priceCents / 100).toFixed(2)}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5 text-foreground/70" />
                    <span>{service.durationMin} mins</span>
                  </span>
                  {service.bufferMin > 0 ? (
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      +{service.bufferMin}m buffer
                    </span>
                  ) : (
                    <span className="text-[11px] text-muted-foreground/60">
                      No buffer
                    </span>
                  )}
                </div>

                {isOwner && (
                  <div className="flex items-center justify-end gap-2 border-t border-border/50 pt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStartEdit(service)}
                      className="h-8 gap-1 text-xs"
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
                      className="h-8 gap-1 text-xs text-red-600 hover:bg-red-500/10 hover:text-red-700 dark:text-red-400"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete</span>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
