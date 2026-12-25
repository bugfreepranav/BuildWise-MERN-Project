import { describe, expect, it } from "vitest";
import { calculateEstimate } from "./estimator";
import {
  buildEstimateComparison,
  resolveCompareIds,
  type ComparableEstimate,
} from "./compare";

describe("estimate comparison helper", () => {
  const base = calculateEstimate({
    area: 1500,
    type: "Residential",
    quality: "Standard",
    locationTier: "Tier 2 (City)",
    floors: 1,
    includeContingency: false,
  });

  const premium = calculateEstimate({
    area: 1500,
    type: "Residential",
    quality: "Premium",
    locationTier: "Tier 2 (City)",
    floors: 1,
    includeContingency: true,
  });

  it("reports zero deltas and Same markers for identical estimates", () => {
    const cmp = buildEstimateComparison(base, base);
    expect(cmp.totalCostDiff).toBe(0);
    expect(cmp.totalCostPct).toBe(0);
    const totalRow = cmp.rows.find((r) => r.key === "totalCost");
    expect(totalRow?.deltaText).toBe("—");
    expect(totalRow?.deltaDirection).toBe("same");
    expect(cmp.rows.find((r) => r.key === "scope")?.deltaText).toBe("Same");
  });

  it("computes positive B-minus-A cost, rate, contingency, and percentage deltas", () => {
    const cmp = buildEstimateComparison(base, premium);
    expect(cmp.totalCostDiff).toBe(premium.totalCost - base.totalCost);
    expect(cmp.totalCostDiff).toBe(1_110_000);
    expect(cmp.totalCostPct).toBe(33.6);
    const totalRow = cmp.rows.find((r) => r.key === "totalCost");
    expect(totalRow?.deltaDirection).toBe("higher");
    expect(totalRow?.deltaText).toContain("+₹ 11,10,000");
    expect(totalRow?.deltaText).toContain("+33.6%");
    expect(cmp.rows.find((r) => r.key === "contingency")?.deltaText).toBe(
      "+₹ 2,10,000"
    );
    expect(cmp.rows.find((r) => r.key === "scope")?.deltaText).toBe("Changed");
  });

  it("computes negative deltas when B is cheaper than A", () => {
    const cmp = buildEstimateComparison(premium, base);
    expect(cmp.totalCostDiff).toBe(-1_110_000);
    const totalRow = cmp.rows.find((r) => r.key === "totalCost");
    expect(totalRow?.deltaDirection).toBe("lower");
    expect(totalRow?.deltaText).toContain("-₹ 11,10,000");
    expect(totalRow?.deltaText).toContain("-25.2%");
  });

  it("resolves compare IDs safely for empty, single, stale, and colliding selections", () => {
    const items: ComparableEstimate[] = [
      { id: "a", label: "A", result: base },
      { id: "b", label: "B", result: premium },
    ];
    expect(resolveCompareIds([], "a", "b")).toBeNull();
    expect(resolveCompareIds([items[0]], "a", "b")).toBeNull();

    expect(resolveCompareIds(items, "missing", "missing")).toEqual({
      left: items[0],
      right: items[1],
    });
    expect(resolveCompareIds(items, "b", "b")).toEqual({
      left: items[1],
      right: items[0],
    });
    expect(resolveCompareIds(items, "b", "a")).toEqual({
      left: items[1],
      right: items[0],
    });
  });
});
