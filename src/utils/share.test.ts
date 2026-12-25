import { describe, expect, it } from "vitest";
import { calculateEstimate } from "./estimator";
import { buildShareProposalPath, parseShareProposalParams } from "./share";

describe("read-only share proposal links", () => {
  const sample = calculateEstimate({
    area: 1800,
    type: "Villa / Duplex",
    quality: "Premium",
    locationTier: "Tier 1 (Metro)",
    floors: 2,
    includeContingency: true,
    customRatePerSqft: 3200,
  });

  it("round-trips valid estimate parameters and trims/caps optional label", () => {
    const longLabel = `  ${"A".repeat(200)}  `;
    const path = buildShareProposalPath(sample, longLabel);
    expect(path.startsWith("/share?")).toBe(true);

    const parsed = parseShareProposalParams(
      new URLSearchParams(path.slice("/share?".length))
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.input).toEqual({
      area: 1800,
      type: "Villa / Duplex",
      quality: "Premium",
      locationTier: "Tier 1 (Metro)",
      floors: 2,
      includeContingency: true,
      customRatePerSqft: 3200,
    });
    expect(parsed.label).toHaveLength(140);
  });

  it("ignores tampered totalCost query parameters so BOQ is always recomputed", () => {
    const path = buildShareProposalPath(sample, "Client Proposal");
    const params = new URLSearchParams(path.slice("/share?".length));
    params.set("totalCost", "1");

    const parsed = parseShareProposalParams(params);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const recomputed = calculateEstimate(parsed.input);
    expect(recomputed.totalCost).toBe(sample.totalCost);
    expect(recomputed.totalCost).toBeGreaterThan(1);
  });

  it("rejects missing required parameters", () => {
    const parsed = parseShareProposalParams(new URLSearchParams("area=1500"));
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.error).toContain("missing required");
  });

  it("rejects invalid area, enum, floors, and customRate values", () => {
    const cases = [
      "area=-500&type=Residential&quality=Standard&locationTier=Tier+2+(City)&floors=1",
      "area=1500&type=Spaceship&quality=Standard&locationTier=Tier+2+(City)&floors=1",
      "area=1500&type=Residential&quality=Standard&locationTier=Tier+2+(City)&floors=9",
      "area=1500&type=Residential&quality=Standard&locationTier=Tier+2+(City)&floors=1&customRate=100",
    ];
    for (const qs of cases) {
      const parsed = parseShareProposalParams(new URLSearchParams(qs));
      expect(parsed.ok).toBe(false);
    }
  });
});
