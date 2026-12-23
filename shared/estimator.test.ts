import { describe, expect, it } from "vitest";
import {
  CONSTRUCTION_TYPE_CONFIG,
  CONTINGENCY_RATE,
  COST_PER_SQFT,
  FLOOR_MULTIPLIER,
  FLOOR_OPTIONS,
  LOCATION_TIER_CONFIG,
  LOCATION_TIERS,
  MATERIAL_BASE_RATES,
  QUALITY_TYPES,
} from "./domain.js";
import { calculateEstimate, type EstimateInput } from "./estimator.js";
import { calculatorSchema } from "./schemas.js";

const BASE_INPUT: EstimateInput = {
  area: 1500,
  type: "Residential",
  quality: "Standard",
  locationTier: "Tier 2 (City)",
  floors: 2,
  includeContingency: false,
};

describe("shared BOQ engine — calculatorSchema validation", () => {
  it("accepts minimal valid input with optional customRatePerSqft omitted or undefined", () => {
    const omitted = calculatorSchema.safeParse(BASE_INPUT);
    expect(omitted.success).toBe(true);

    const explicitUndefined = calculatorSchema.safeParse({
      ...BASE_INPUT,
      customRatePerSqft: undefined,
    });
    expect(explicitUndefined.success).toBe(true);
  });

  it("accepts boundary valid areas and custom rates", () => {
    expect(
      calculatorSchema.safeParse({
        ...BASE_INPUT,
        area: 0.1,
        floors: 1,
        customRatePerSqft: 500,
      }).success
    ).toBe(true);

    expect(
      calculatorSchema.safeParse({
        ...BASE_INPUT,
        area: 1_000_000,
        floors: 5,
        customRatePerSqft: 50_000,
      }).success
    ).toBe(true);
  });

  it.each([0, -1, -1500, 1_000_001, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, "1500"])(
    "rejects invalid area: %s",
    (area) => {
      const res = calculatorSchema.safeParse({ ...BASE_INPUT, area });
      expect(res.success).toBe(false);
    }
  );

  it.each([0, -1, 6, 2.5, Number.NaN, "2"])(
    "rejects invalid floor count: %s",
    (floors) => {
      const res = calculatorSchema.safeParse({ ...BASE_INPUT, floors });
      expect(res.success).toBe(false);
    }
  );

  it.each([0, -100, 499, 50_001, Number.NaN, Number.POSITIVE_INFINITY, "2200"])(
    "rejects invalid customRatePerSqft: %s",
    (customRatePerSqft) => {
      const res = calculatorSchema.safeParse({
        ...BASE_INPUT,
        customRatePerSqft,
      });
      expect(res.success).toBe(false);
    }
  );

  it("rejects invalid enum values for type, quality, and locationTier", () => {
    expect(
      calculatorSchema.safeParse({ ...BASE_INPUT, type: "Industrial" }).success
    ).toBe(false);
    expect(
      calculatorSchema.safeParse({ ...BASE_INPUT, quality: "Luxury" }).success
    ).toBe(false);
    expect(
      calculatorSchema.safeParse({ ...BASE_INPUT, locationTier: "Tier 4" })
        .success
    ).toBe(false);
  });

  it("rejects missing required fields", () => {
    const missingArea = { ...BASE_INPUT } as Partial<EstimateInput>;
    delete missingArea.area;
    expect(calculatorSchema.safeParse(missingArea).success).toBe(false);

    const missingContingency = { ...BASE_INPUT } as Partial<EstimateInput>;
    delete missingContingency.includeContingency;
    expect(calculatorSchema.safeParse(missingContingency).success).toBe(false);
  });
});

describe("shared BOQ engine — calculateEstimate edge cases", () => {
  it("documents current unguarded direct-call behaviour for zero area (validated upstream by Zod)", () => {
    const res = calculateEstimate({ ...BASE_INPUT, area: 0, floors: 1 });
    expect(res.totalArea).toBe(0);
    expect(res.baseCost).toBe(0);
    expect(res.totalCost).toBe(0);
    expect(res.materials).toEqual({
      cement: 0,
      steel: 0,
      bricks: 0,
      sand: 0,
      aggregate: 0,
    });
    expect(res.boqItems.every((i) => i.cost === 0 && !Number.isNaN(i.cost))).toBe(true);
    expect(res.boqItems.every((i) => i.unitRate === null || Number.isFinite(i.unitRate))).toBe(true);
  });

  it("documents current unguarded direct-call behaviour for negative area (no runtime clamp in pure engine)", () => {
    const res = calculateEstimate({ ...BASE_INPUT, area: -500, floors: 1 });
    expect(res.totalArea).toBe(-500);
    expect(res.baseCost).toBeLessThan(0);
    expect(res.totalCost).toBeLessThan(0);
    expect(res.duration).toBe("6 - 8 Months");
  });

  it("handles maximum schema-valid area (1,000,000 sq.ft × 5 floors) cleanly without overflow or NaN", () => {
    const res = calculateEstimate({
      area: 1_000_000,
      type: "Commercial",
      quality: "Premium",
      locationTier: "Tier 1 (Metro)",
      floors: 5,
      includeContingency: true,
    });

    expect(res.totalArea).toBe(5_000_000);
    expect(Number.isFinite(res.totalCost)).toBe(true);
    expect(Number.isSafeInteger(res.totalCost)).toBe(true);
    expect(res.duration).toBe("18 - 24 Months");

    const breakdownSum =
      res.costBreakdown.materials +
      res.costBreakdown.labour +
      res.costBreakdown.finishing +
      res.costBreakdown.mepAndMisc +
      res.costBreakdown.contingency;
    expect(breakdownSum).toBe(res.totalCost);

    const boqSum = res.boqItems.reduce((sum, item) => sum + item.cost, 0);
    expect(boqSum).toBe(res.costBreakdown.materials);
  });

  it("handles boundary floor counts (1 and 5) with exact FLOOR_MULTIPLIER scaling", () => {
    const oneFloor = calculateEstimate({ ...BASE_INPUT, area: 1000, floors: 1 });
    const fiveFloors = calculateEstimate({ ...BASE_INPUT, area: 1000, floors: 5 });

    expect(oneFloor.baseCost).toBe(
      Math.round(1000 * oneFloor.effectiveRatePerSqft * FLOOR_MULTIPLIER[1])
    );
    expect(fiveFloors.baseCost).toBe(
      Math.round(1000 * fiveFloors.effectiveRatePerSqft * FLOOR_MULTIPLIER[5])
    );
    expect(fiveFloors.totalArea).toBe(5000);
    // Floor multiplier (4.88) gives modest structural efficiency vs linear 5x.
    expect(fiveFloors.baseCost).toBeLessThan(oneFloor.baseCost * 5);

    for (const f of FLOOR_OPTIONS) {
      const r = calculateEstimate({ ...BASE_INPUT, area: 800, floors: f });
      expect(r.baseCost).toBe(
        Math.round(800 * r.effectiveRatePerSqft * FLOOR_MULTIPLIER[f])
      );
    }
  });

  it("applies exact material grade rates and city multipliers across all tiers", () => {
    for (const quality of QUALITY_TYPES) {
      for (const locationTier of LOCATION_TIERS) {
        const res = calculateEstimate({
          area: 1000,
          type: "Residential",
          quality,
          locationTier,
          floors: 1,
          includeContingency: false,
        });

        const cityMult = LOCATION_TIER_CONFIG[locationTier].multiplier;
        const expectedRate = Math.round(
          COST_PER_SQFT[quality] *
            CONSTRUCTION_TYPE_CONFIG.Residential.rateMultiplier *
            cityMult
        );
        expect(res.effectiveRatePerSqft).toBe(expectedRate);

        const cementItem = res.boqItems.find((i) => i.key === "cement");
        const steelItem = res.boqItems.find((i) => i.key === "steel");
        expect(cementItem?.unitRate).toBe(
          Math.round(MATERIAL_BASE_RATES[quality].cement * cityMult)
        );
        expect(steelItem?.unitRate).toBe(
          Math.round(MATERIAL_BASE_RATES[quality].steel * cityMult)
        );
      }
    }
  });

  it("rounds fractional material quantities up with Math.ceil and reconciles category residuals", () => {
    // 1001 sq.ft × 0.4 bags/sq.ft = 400.4 -> 401; × 1.8 sand = 1801.8 -> 1802; × 1.5 agg = 1501.5 -> 1502
    const res = calculateEstimate({
      area: 1001,
      type: "Residential",
      quality: "Standard",
      locationTier: "Tier 2 (City)",
      floors: 1,
      includeContingency: true,
    });

    expect(res.materials.cement).toBe(401);
    expect(res.materials.steel).toBe(4004);
    expect(res.materials.bricks).toBe(8008);
    expect(res.materials.sand).toBe(1802);
    expect(res.materials.aggregate).toBe(1502);

    expect(res.contingencyCost).toBe(
      Math.round(res.baseCost * CONTINGENCY_RATE)
    );

    // Odd fractional areas still reconcile costBreakdown exactly via mepAndMisc residual.
    for (const area of [7, 13, 999, 1234.56]) {
      const r = calculateEstimate({
        area,
        type: "Villa / Duplex",
        quality: "Premium",
        locationTier: "Tier 1 (Metro)",
        floors: 3,
        includeContingency: true,
      });
      const sum =
        r.costBreakdown.materials +
        r.costBreakdown.labour +
        r.costBreakdown.finishing +
        r.costBreakdown.mepAndMisc +
        r.costBreakdown.contingency;
      expect(sum).toBe(r.totalCost);
      expect(r.costBreakdown.mepAndMisc).toBeGreaterThanOrEqual(0);
    }
  });

  it("scales grey-structure BOQ costs proportionally when rawSum exceeds materialsBudget under low custom rate", () => {
    const res = calculateEstimate({
      area: 1000,
      type: "Commercial",
      quality: "Premium",
      locationTier: "Tier 1 (Metro)",
      floors: 2,
      includeContingency: false,
      customRatePerSqft: 500,
    });

    const other = res.boqItems.find((i) => i.key === "otherMaterials");
    const cement = res.boqItems.find((i) => i.key === "cement");
    const rawCementRate = Math.round(
      MATERIAL_BASE_RATES.Premium.cement *
        LOCATION_TIER_CONFIG["Tier 1 (Metro)"].multiplier
    );

    expect(res.isCustomRate).toBe(true);
    expect(other?.cost).toBe(0);
    expect(cement?.unitRate).toBeLessThan(rawCementRate);
    expect(res.boqItems.reduce((s, i) => s + i.cost, 0)).toBe(
      res.costBreakdown.materials
    );
    // tierComparison ignores customRatePerSqft and stays market-based.
    expect(res.tierComparison.every((t) => t.effectiveRatePerSqft > 500)).toBe(
      true
    );
  });

  it("reconciles BOQ sum identically across tiny schema-valid areas where per-line rounding can overshoot", () => {
    for (const area of [0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.04, 0.05, 0.1]) {
      const res = calculateEstimate({
        area,
        type: "Commercial",
        quality: "Premium",
        locationTier: "Tier 1 (Metro)",
        floors: 1,
        includeContingency: false,
        customRatePerSqft: 500,
      });

      const boqSum = res.boqItems.reduce((s, i) => s + i.cost, 0);
      expect(res.boqItems.every((i) => Number.isFinite(i.cost) && i.cost >= 0)).toBe(
        true
      );
      expect(boqSum).toBe(res.costBreakdown.materials);
    }
  });

  it("ignores non-finite customRatePerSqft (NaN / Infinity) and falls back to indicative market rate", () => {
    const withNaN = calculateEstimate({
      ...BASE_INPUT,
      customRatePerSqft: Number.NaN,
    });
    const withInf = calculateEstimate({
      ...BASE_INPUT,
      customRatePerSqft: Number.POSITIVE_INFINITY,
    });
    const baseline = calculateEstimate(BASE_INPUT);

    expect(withNaN.isCustomRate).toBe(false);
    expect(withInf.isCustomRate).toBe(false);
    expect(withNaN.customRatePerSqft).toBeUndefined();
    expect(withInf.customRatePerSqft).toBeUndefined();
    expect(withNaN.totalCost).toBe(baseline.totalCost);
    expect(withInf.totalCost).toBe(baseline.totalCost);
  });

  it("hits every duration bucket threshold accurately including construction durationFactor", () => {
    expect(calculateEstimate({ ...BASE_INPUT, area: 999, floors: 1 }).duration).toBe("6 - 8 Months");
    expect(calculateEstimate({ ...BASE_INPUT, area: 1000, floors: 1 }).duration).toBe("8 - 12 Months");
    expect(calculateEstimate({ ...BASE_INPUT, area: 2199, floors: 1 }).duration).toBe("8 - 12 Months");
    expect(calculateEstimate({ ...BASE_INPUT, area: 2200, floors: 1 }).duration).toBe("12 - 18 Months");
    expect(calculateEstimate({ ...BASE_INPUT, area: 4499, floors: 1 }).duration).toBe("12 - 18 Months");
    expect(calculateEstimate({ ...BASE_INPUT, area: 4500, floors: 1 }).duration).toBe("18 - 24 Months");

    // Villa / Duplex durationFactor (1.1): 910 * 1.1 = 1001 -> pushes into "8 - 12 Months".
    expect(
      calculateEstimate({
        ...BASE_INPUT,
        type: "Villa / Duplex",
        area: 910,
        floors: 1,
      }).duration
    ).toBe("8 - 12 Months");

    // Commercial durationFactor (1.2): 3750 * 1.2 = 4500 -> pushes into "18 - 24 Months".
    expect(
      calculateEstimate({
        ...BASE_INPUT,
        type: "Commercial",
        area: 3750,
        floors: 1,
      }).duration
    ).toBe("18 - 24 Months");
  });

  it("is strictly deterministic and does not mutate frozen inputs or share nested references", () => {
    const frozenInput: EstimateInput = Object.freeze({
      area: 1750,
      type: "Villa / Duplex",
      quality: "Premium",
      locationTier: "Tier 1 (Metro)",
      floors: 3,
      includeContingency: true,
    });

    const first = calculateEstimate(frozenInput);
    const second = calculateEstimate(frozenInput);

    expect(first).toEqual(second);
    expect(first).not.toBe(second);
    expect(first.boqItems).not.toBe(second.boqItems);
    expect(first.materials).not.toBe(second.materials);
    expect(first.tierComparison).not.toBe(second.tierComparison);
  });
});
