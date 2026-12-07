import { z } from "zod";

export const serviceFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Service name must be at least 2 characters")
    .max(60, "Service name cannot exceed 60 characters"),
  durationMin: z.coerce
    .number()
    .int("Duration must be a whole number of minutes")
    .min(5, "Duration must be at least 5 minutes")
    .max(480, "Duration cannot exceed 480 minutes (8 hours)"),
  bufferMin: z.coerce
    .number()
    .int("Buffer must be a whole number of minutes")
    .min(0, "Buffer cannot be negative")
    .max(120, "Buffer cannot exceed 120 minutes")
    .default(0),
  price: z.coerce
    .number()
    .min(0, "Price cannot be negative")
    .max(100000, "Price cannot exceed 100,000"),
});

export const updateServiceFormSchema = serviceFormSchema.extend({
  id: z.string().min(1, "Service ID is required"),
});

export const deleteServiceIdSchema = z
  .string()
  .trim()
  .min(1, "Invalid service ID provided.");

export type ServiceFormInput = z.infer<typeof serviceFormSchema>;
export type UpdateServiceFormInput = z.infer<typeof updateServiceFormSchema>;
