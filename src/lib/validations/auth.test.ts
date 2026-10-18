import { describe, it, expect } from "vitest";
import { signupSchema, loginSchema } from "./auth";

describe("signupSchema", () => {
  it("passes validation with valid fields", () => {
    const validData = {
      name: "Jane Doe",
      email: "jane@example.com",
      password: "password123",
    };
    const result = signupSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Jane Doe");
      expect(result.data.email).toBe("jane@example.com");
      expect(result.data.password).toBe("password123");
    }
  });

  it("fails when name is empty or only whitespace", () => {
    const result = signupSchema.safeParse({
      name: "   ",
      email: "jane@example.com",
      password: "password123",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.name).toContain(
        "Name is required"
      );
    }
  });

  it("fails when email is empty or invalid format", () => {
    const emptyResult = signupSchema.safeParse({
      name: "Jane Doe",
      email: "",
      password: "password123",
    });
    expect(emptyResult.success).toBe(false);
    if (!emptyResult.success) {
      expect(emptyResult.error.flatten().fieldErrors.email).toContain(
        "Email is required"
      );
    }

    const invalidResult = signupSchema.safeParse({
      name: "Jane Doe",
      email: "invalid-email-address",
      password: "password123",
    });
    expect(invalidResult.success).toBe(false);
    if (!invalidResult.success) {
      expect(invalidResult.error.flatten().fieldErrors.email).toContain(
        "Please enter a valid email address"
      );
    }
  });

  it("fails when password is less than 8 characters", () => {
    const result = signupSchema.safeParse({
      name: "Jane Doe",
      email: "jane@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password).toContain(
        "Password must be at least 8 characters long"
      );
    }
  });

  it("passes when password is exactly 8 characters", () => {
    const result = signupSchema.safeParse({
      name: "Jane Doe",
      email: "jane@example.com",
      password: "12345678",
    });
    expect(result.success).toBe(true);
  });
});

describe("loginSchema", () => {
  it("passes validation with valid email and password", () => {
    const validData = {
      email: "jane@example.com",
      password: "anypassword",
    };
    const result = loginSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("fails when email is empty or invalid", () => {
    const emptyResult = loginSchema.safeParse({
      email: "",
      password: "anypassword",
    });
    expect(emptyResult.success).toBe(false);
    if (!emptyResult.success) {
      expect(emptyResult.error.flatten().fieldErrors.email).toContain(
        "Email is required"
      );
    }

    const invalidResult = loginSchema.safeParse({
      email: "not-an-email",
      password: "anypassword",
    });
    expect(invalidResult.success).toBe(false);
    if (!invalidResult.success) {
      expect(invalidResult.error.flatten().fieldErrors.email).toContain(
        "Please enter a valid email address"
      );
    }
  });

  it("fails when password is empty", () => {
    const result = loginSchema.safeParse({
      email: "jane@example.com",
      password: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password).toContain(
        "Password is required"
      );
    }
  });
});
