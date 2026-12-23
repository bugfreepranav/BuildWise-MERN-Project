import { describe, expect, it } from "vitest";
import { analyzeEstimateBudget, parseProjectBrief } from "./advisor.js";
import { calculateEstimate } from "./estimator.js";

describe("parseProjectBrief", () => {
  it("parses area, G+1 floors, duplex type, Ranchi tier, and lakh budget", () => {
    const parsed = parseProjectBrief(
      "1800 sq ft G+1 duplex villa in Ranchi within 65 lakh budget"
    );

    expect(parsed.input).toEqual({
      area: 1800,
      floors: 2,
      type: "Villa / Duplex",
      quality: "Standard",
      locationTier: "Tier 2 (City)",
      includeContingency: false,
    });
    expect(parsed.targetBudgetInr).toBe(6_500_000);
    expect(parsed.extractedFields.length).toBeGreaterThanOrEqual(4);
  });

  it("parses commercial metro builds with crore budgets and contingency", () => {
    const parsed = parseProjectBrief(
      "2500 sqft 3 storey commercial office in Delhi premium with contingency 2.5 cr"
    );

    expect(parsed.input).toEqual({
      area: 2500,
      floors: 3,
      type: "Commercial",
      quality: "Premium",
      locationTier: "Tier 1 (Metro)",
      includeContingency: true,
    });
    expect(parsed.targetBudgetInr).toBe(25_000_000);
  });

  it("falls back transparently when brief omits area or location", () => {
    const parsed = parseProjectBrief("basic family house with buffer");
    expect(parsed.input.area).toBe(1500);
    expect(parsed.input.quality).toBe("Basic");
    expect(parsed.input.includeContingency).toBe(true);
    expect(parsed.assumptions.length).toBeGreaterThan(0);
  });

  it("does not enable contingency on unrelated margin phrasing", () => {
    const unrelated = parseProjectBrief(
      "1200 sqft house with small margin of error"
    );
    expect(unrelated.input.includeContingency).toBe(false);

    const explicit = parseProjectBrief(
      "1200 sqft house with safety margin included"
    );
    expect(explicit.input.includeContingency).toBe(true);
  });
});

describe("analyzeEstimateBudget", () => {
  it("generates exact deterministic savings scenarios when over target budget", () => {
    const input = {
      area: 1800,
      type: "Villa / Duplex" as const,
      quality: "Premium" as const,
      locationTier: "Tier 2 (City)" as const,
      floors: 2 as const,
      includeContingency: false,
    };

    const current = calculateEstimate(input);
    const advisory = analyzeEstimateBudget(input, 7_500_000, current);

    expect(advisory.budgetStatus).toBe("over");
    expect(advisory.deltaFromBudgetInr).toBe(current.totalCost - 7_500_000);
    expect(advisory.recommendations.length).toBeGreaterThanOrEqual(2);

    for (const rec of advisory.recommendations) {
      const verified = calculateEstimate(rec.suggestedInput);
      expect(rec.estimatedTotal).toBe(verified.totalCost);
      expect(rec.deltaInr).toBe(verified.totalCost - current.totalCost);
    }
  });

  it("suggests affordable upgrades and contingency when well within budget", () => {
    const input = {
      area: 1200,
      type: "Residential" as const,
      quality: "Basic" as const,
      locationTier: "Tier 2 (City)" as const,
      floors: 1 as const,
      includeContingency: false,
    };

    const advisory = analyzeEstimateBudget(input, 3_500_000);
    expect(advisory.budgetStatus).toBe("within");
    expect(advisory.recommendations.some((r) => r.id === "upgrade-standard")).toBe(
      true
    );
    expect(advisory.recommendations.some((r) => r.id === "add-contingency")).toBe(
      true
    );
  });
});
