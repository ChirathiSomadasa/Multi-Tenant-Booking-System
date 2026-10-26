import { describe, it, expect } from "vitest";
import {
  serviceFormSchema,
  updateServiceFormSchema,
} from "@/lib/validators/service";

describe("serviceFormSchema validation", () => {
  it("validates correct service input", () => {
    const input = {
      name: "Haircut & Beard Trim",
      durationMin: 45,
      bufferMin: 15,
      price: 35.5,
    };

    const res = serviceFormSchema.safeParse(input);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.name).toBe("Haircut & Beard Trim");
      expect(res.data.durationMin).toBe(45);
      expect(res.data.bufferMin).toBe(15);
      expect(res.data.price).toBe(35.5);
    }
  });

  it("defaults bufferMin to 0 when omitted", () => {
    const input = {
      name: "Standard Consultation",
      durationMin: 30,
      price: 50,
    };

    const res = serviceFormSchema.safeParse(input);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.bufferMin).toBe(0);
    }
  });

  it("coerces string numbers into valid numbers", () => {
    const input = {
      name: "Quick Shave",
      durationMin: "20",
      bufferMin: "5",
      price: "15.00",
    };

    const res = serviceFormSchema.safeParse(input);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.durationMin).toBe(20);
      expect(res.data.bufferMin).toBe(5);
      expect(res.data.price).toBe(15);
    }
  });

  it("rejects names shorter than 2 characters", () => {
    const res = serviceFormSchema.safeParse({
      name: "A",
      durationMin: 30,
      price: 20,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.name).toBeDefined();
    }
  });

  it("rejects names longer than 60 characters", () => {
    const res = serviceFormSchema.safeParse({
      name: "A".repeat(61),
      durationMin: 30,
      price: 20,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.name).toBeDefined();
    }
  });

  it("rejects duration less than 5 minutes", () => {
    const res = serviceFormSchema.safeParse({
      name: "Micro Session",
      durationMin: 4,
      price: 10,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.durationMin).toBeDefined();
    }
  });

  it("rejects duration greater than 480 minutes (8 hours)", () => {
    const res = serviceFormSchema.safeParse({
      name: "Overlong Session",
      durationMin: 481,
      price: 100,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.durationMin).toBeDefined();
    }
  });

  it("rejects negative buffer time", () => {
    const res = serviceFormSchema.safeParse({
      name: "Valid Service",
      durationMin: 30,
      bufferMin: -5,
      price: 20,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.bufferMin).toBeDefined();
    }
  });

  it("rejects buffer time greater than 120 minutes", () => {
    const res = serviceFormSchema.safeParse({
      name: "Valid Service",
      durationMin: 30,
      bufferMin: 121,
      price: 20,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.bufferMin).toBeDefined();
    }
  });

  it("rejects negative price", () => {
    const res = serviceFormSchema.safeParse({
      name: "Free Service",
      durationMin: 30,
      price: -1,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.price).toBeDefined();
    }
  });

  it("accepts zero price (free services)", () => {
    const res = serviceFormSchema.safeParse({
      name: "Complimentary Touch-up",
      durationMin: 15,
      price: 0,
    });

    expect(res.success).toBe(true);
  });
});

describe("updateServiceFormSchema validation", () => {
  it("requires id for updating", () => {
    const res = updateServiceFormSchema.safeParse({
      name: "Updated Name",
      durationMin: 45,
      price: 40,
    });

    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.id).toBeDefined();
    }
  });

  it("validates when valid id is provided", () => {
    const res = updateServiceFormSchema.safeParse({
      id: "srv-12345",
      name: "Updated Name",
      durationMin: 45,
      price: 40,
    });

    expect(res.success).toBe(true);
  });
});
