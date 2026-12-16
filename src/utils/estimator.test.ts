import { describe, expect, it } from "vitest";
import {
  CONSTRUCTION_TYPES,
  FLOOR_OPTIONS,
  LOCATION_TIERS,
  QUALITY_TYPES,
} from "./constants";
import { calculateEstimate } from "./estimator";
import { calculatorSchema, contactSchema } from "./schemas";

describe("calculateEstimate", () => {
  it("computes baseline Residential Tier 2 Standard estimate accurately", () => {
    const result = calculateEstimate({
      area: 1500,
      type: "Residential",
      quality: "Standard",
      locationTier: "Tier 2 (City)",
      floors: 2,
      includeContingency: false,
    });

    expect(result.totalArea).toBe(3000);
    expect(result.effectiveRatePerSqft).toBe(2200);
    expect(result.baseCost).toBe(6435000);
    expect(result.contingencyCost).toBe(0);
    expect(result.totalCost).toBe(6435000);
    expect(result.duration).toBe("12 - 18 Months");
    expect(result.materials).toEqual({
      cement: 1200,
      steel: 12000,
      bricks: 24000,
      sand: 5400,
      aggregate: 4500,
    });
    expect(result.tierComparison).toHaveLength(3);
  });

  it("differentiates Residential, Villa / Duplex, and Commercial estimates", () => {
    const baseInput = {
      area: 1500,
      quality: "Standard" as const,
      locationTier: "Tier 2 (City)" as const,
      floors: 2 as const,
      includeContingency: false,
    };

    const residential = calculateEstimate({ ...baseInput, type: "Residential" });
    const villa = calculateEstimate({ ...baseInput, type: "Villa / Duplex" });
    const commercial = calculateEstimate({ ...baseInput, type: "Commercial" });

    expect(villa.totalCost).toBeGreaterThan(residential.totalCost);
    expect(commercial.totalCost).toBeGreaterThan(villa.totalCost);
    expect(commercial.materials.steel).toBeGreaterThan(residential.materials.steel);
    expect(commercial.materials.cement).toBeGreaterThan(residential.materials.cement);
  });

  it("scales estimates by location tier and optional 5% contingency", () => {
    const tier3 = calculateEstimate({
      area: 1000,
      type: "Residential",
      quality: "Standard",
      locationTier: "Tier 3 (Town)",
      floors: 1,
      includeContingency: false,
    });
    const tier1 = calculateEstimate({
      area: 1000,
      type: "Residential",
      quality: "Standard",
      locationTier: "Tier 1 (Metro)",
      floors: 1,
      includeContingency: true,
    });

    expect(tier1.baseCost).toBeGreaterThan(tier3.baseCost);
    expect(tier1.contingencyCost).toBe(Math.round(tier1.baseCost * 0.05));
    expect(tier1.totalCost).toBe(tier1.baseCost + tier1.contingencyCost);
  });

  it("honors customRatePerSqft override while keeping tierComparison market-based", () => {
    const result = calculateEstimate({
      area: 1000,
      type: "Residential",
      quality: "Standard",
      locationTier: "Tier 2 (City)",
      floors: 1,
      includeContingency: false,
      customRatePerSqft: 3100,
    });

    expect(result.isCustomRate).toBe(true);
    expect(result.effectiveRatePerSqft).toBe(3100);
    expect(result.totalCost).toBe(3100000);
    expect(result.tierComparison[1].effectiveRatePerSqft).toBe(2200);
  });

  it("reconciles costBreakdown and BOQ item sums identically across all variants", () => {
    for (const type of CONSTRUCTION_TYPES) {
      for (const quality of QUALITY_TYPES) {
        for (const locationTier of LOCATION_TIERS) {
          for (const floors of FLOOR_OPTIONS) {
            const res = calculateEstimate({
              area: 1250,
              type,
              quality,
              locationTier,
              floors,
              includeContingency: true,
            });
            const breakdownSum =
              res.costBreakdown.materials +
              res.costBreakdown.labour +
              res.costBreakdown.finishing +
              res.costBreakdown.mepAndMisc +
              res.costBreakdown.contingency;

            expect(breakdownSum).toBe(res.totalCost);

            const boqSum = res.boqItems.reduce((s, item) => s + item.cost, 0);
            expect(boqSum).toBe(res.costBreakdown.materials);
            expect(res.boqItems.every((i) => i.cost >= 0)).toBe(true);
          }
        }
      }
    }

    // Even at minimum custom rate override (₹500/sq.ft), BOQ must still reconcile cleanly.
    const lowCustom = calculateEstimate({
      area: 1000,
      type: "Commercial",
      quality: "Premium",
      locationTier: "Tier 1 (Metro)",
      floors: 3,
      includeContingency: false,
      customRatePerSqft: 500,
    });
    const boqSumLow = lowCustom.boqItems.reduce((s, item) => s + item.cost, 0);
    expect(boqSumLow).toBe(lowCustom.costBreakdown.materials);
    expect(lowCustom.boqItems.every((i) => i.cost >= 0)).toBe(true);
  });
});

describe("validation schemas", () => {
  it("validates calculator inputs and rejects invalid bounds", () => {
    expect(
      calculatorSchema.safeParse({
        area: 0,
        type: "Residential",
        quality: "Standard",
        locationTier: "Tier 2 (City)",
        floors: 1,
        includeContingency: false,
      }).success
    ).toBe(false);

    expect(
      calculatorSchema.safeParse({
        area: 1500,
        type: "Commercial",
        quality: "Premium",
        locationTier: "Tier 1 (Metro)",
        floors: 5,
        includeContingency: true,
        customRatePerSqft: 300,
      }).success
    ).toBe(false);

    expect(
      calculatorSchema.safeParse({
        area: 1500,
        type: "Commercial",
        quality: "Premium",
        locationTier: "Tier 1 (Metro)",
        floors: 5,
        includeContingency: true,
        customRatePerSqft: 3200,
      }).success
    ).toBe(true);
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
