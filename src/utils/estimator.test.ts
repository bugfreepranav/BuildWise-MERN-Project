import { describe, expect, it } from "vitest";
import { calculateEstimate } from "./estimator";
import { calculatorSchema, contactSchema } from "./schemas";

describe("calculateEstimate", () => {
  it("computes expected cost, duration, and material quantities", () => {
    const result = calculateEstimate({
      area: 1500,
      type: "Residential",
      quality: "Standard",
      floors: 2,
    });

    expect(result.totalArea).toBe(3000);
    expect(result.totalCost).toBe(6435000);
    expect(result.duration).toBe("12 - 18 Months");
    expect(result.materials).toEqual({
      cement: 1200,
      steel: 12000,
      bricks: 24000,
      sand: 5400,
      aggregate: 4500,
    });
  });

  it("assigns shorter durations for smaller built-up totals", () => {
    expect(
      calculateEstimate({
        area: 800,
        type: "Residential",
        quality: "Basic",
        floors: 1,
      }).duration
    ).toBe("6 - 8 Months");

    expect(
      calculateEstimate({
        area: 1200,
        type: "Commercial",
        quality: "Premium",
        floors: 1,
      }).duration
    ).toBe("8 - 12 Months");
  });
});

describe("validation schemas", () => {
  it("rejects non-positive area in calculatorSchema", () => {
    const parsed = calculatorSchema.safeParse({
      area: 0,
      type: "Residential",
      quality: "Standard",
      floors: 1,
    });
    expect(parsed.success).toBe(false);
  });

  it("validates contact form fields", () => {
    expect(
      contactSchema.safeParse({
        name: "A",
        email: "invalid",
        phone: "12",
        message: "short",
      }).success
    ).toBe(false);

    expect(
      contactSchema.safeParse({
        name: "Pranav Ranjan",
        email: "pranav@example.com",
        phone: "+91 9876543210",
        message: "Looking for a 2-floor residential construction estimate.",
      }).success
    ).toBe(true);
  });
});
