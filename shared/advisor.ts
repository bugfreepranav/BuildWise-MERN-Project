import type {
  ConstructionType,
  FloorCount,
  LocationTier,
  QualityType,
} from "./domain.js";
import {
  calculateEstimate,
  type EstimateInput,
  type EstimateResult,
} from "./estimator.js";

export interface ParsedProjectBrief {
  input: EstimateInput;
  targetBudgetInr?: number;
  extractedFields: string[];
  assumptions: string[];
}

export interface AdvisorRecommendation {
  id: string;
  title: string;
  description: string;
  estimatedTotal: number;
  deltaInr: number;
  suggestedInput: EstimateInput;
}

export interface BudgetAdvisory {
  summary: string;
  topDrivers: string[];
  budgetStatus: "none" | "within" | "tight" | "over";
  targetBudgetInr?: number;
  deltaFromBudgetInr?: number;
  recommendations: AdvisorRecommendation[];
  limitations: string[];
}

function extractBudgetInr(text: string): number | undefined {
  const croreMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore|crores)\b/i);
  if (croreMatch) {
    const val = Math.round(Number(croreMatch[1]) * 10_000_000);
    if (Number.isFinite(val) && val > 0) return val;
  }

  const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lakhs?|lacs?|l)\b/i);
  if (lakhMatch) {
    const val = Math.round(Number(lakhMatch[1]) * 100_000);
    if (Number.isFinite(val) && val > 0) return val;
  }

  const inrMatch = text.match(/(?:₹|rs\.?|inr)\s*(\d[\d,]{4,})/i);
  if (inrMatch) {
    const val = Math.round(Number(inrMatch[1].replace(/,/g, "")));
    if (Number.isFinite(val) && val >= 100_000) return val;
  }

  return undefined;
}

function clampFloor(raw: number): FloorCount {
  if (raw <= 1) return 1;
  if (raw === 2) return 2;
  if (raw === 3) return 3;
  if (raw === 4) return 4;
  return 5;
}

/** Parses natural-language project requirements into validated EstimateInput + assumptions. */
export function parseProjectBrief(brief: string): ParsedProjectBrief {
  const text = brief.trim();
  const extractedFields: string[] = [];
  const assumptions: string[] = [];

  const targetBudgetInr = extractBudgetInr(text);
  if (targetBudgetInr !== undefined) {
    extractedFields.push(
      `Target budget: ₹ ${targetBudgetInr.toLocaleString("en-IN")}`
    );
  }

  // Extract area (with sq.ft-like unit).
  const areaMatch = text.match(
    /(\d[\d,]*(?:\.\d+)?)\s*(?:sq\.?\s*ft|sqft|square\s*feet|sft)\b/i
  );
  let area = 1500;
  if (areaMatch) {
    const parsed = Math.round(Number(areaMatch[1].replace(/,/g, "")));
    if (Number.isFinite(parsed) && parsed >= 100 && parsed <= 1_000_000) {
      area = parsed;
      extractedFields.push(`Footprint area: ${area.toLocaleString("en-IN")} sq.ft`);
    } else {
      assumptions.push("Area outside practical bounds; defaulted to 1,500 sq.ft.");
    }
  } else {
    assumptions.push(
      "Footprint area not specified in brief; defaulted to 1,500 sq.ft."
    );
  }

  // Extract floors (supports G+N, N floors/storeys, or duplex keyword).
  let floors: FloorCount = 1;
  const gPlusMatch = text.match(/\bg\s*\+\s*([0-4])\b/i);
  const floorMatch = text.match(
    /\b([1-5])\s*(?:floors?|storeys?|stories|levels?)\b/i
  );
  if (gPlusMatch) {
    floors = clampFloor(Number(gPlusMatch[1]) + 1);
    extractedFields.push(`Floors: ${floors} (${gPlusMatch[0].toUpperCase()})`);
  } else if (floorMatch) {
    floors = clampFloor(Number(floorMatch[1]));
    extractedFields.push(`Floors: ${floors}`);
  } else if (/\bduplex\b/i.test(text)) {
    floors = 2;
    extractedFields.push("Floors: 2 (inferred from duplex)");
  } else {
    assumptions.push("Number of floors not specified; defaulted to 1 floor.");
  }

  // Extract construction type.
  let type: ConstructionType = "Residential";
  if (
    /\b(commercial|office|retail|shop|showroom|complex|warehouse|plaza)\b/i.test(
      text
    )
  ) {
    type = "Commercial";
    extractedFields.push("Type: Commercial");
  } else if (/\b(villa|duplex|bungalow|penthouse|triplex)\b/i.test(text)) {
    type = "Villa / Duplex";
    extractedFields.push("Type: Villa / Duplex");
  } else if (/\b(residential|home|house|apartment|flat)\b/i.test(text)) {
    type = "Residential";
    extractedFields.push("Type: Residential");
  } else {
    assumptions.push("Construction type defaulted to Residential.");
  }

  // Extract quality tier.
  let quality: QualityType = "Standard";
  if (/\b(premium|luxury|high[-\s]?end|deluxe)\b/i.test(text)) {
    quality = "Premium";
    extractedFields.push("Quality: Premium");
  } else if (/\b(basic|economy|economical|affordable|low[-\s]?cost)\b/i.test(text)) {
    quality = "Basic";
    extractedFields.push("Quality: Basic");
  } else if (/\bstandard\b/i.test(text)) {
    quality = "Standard";
    extractedFields.push("Quality: Standard");
  } else {
    assumptions.push("Material quality defaulted to Standard.");
  }

  // Extract location tier.
  let locationTier: LocationTier = "Tier 2 (City)";
  if (
    /\b(metro|tier\s*1|delhi|mumbai|bengaluru|bangalore|chennai|hyderabad|pune|kolkata|ahmedabad|gurugram|gurgaon|noida)\b/i.test(
      text
    )
  ) {
    locationTier = "Tier 1 (Metro)";
    extractedFields.push("Location: Tier 1 (Metro)");
  } else if (
    /\b(town|tier\s*3|semi[-\s]?urban|village|rural|tehsil)\b/i.test(text)
  ) {
    locationTier = "Tier 3 (Town)";
    extractedFields.push("Location: Tier 3 (Town)");
  } else if (
    /\b(tier\s*2|ranchi|jamshedpur|bokaro|jaipur|lucknow|patna|bhopal|indore|chandigarh|bhubaneswar|nagpur|surat|kochi|city)\b/i.test(
      text
    )
  ) {
    locationTier = "Tier 2 (City)";
    extractedFields.push("Location: Tier 2 (City)");
  } else {
    assumptions.push("Location defaulted to Tier 2 (City).");
  }

  const includeContingency =
    /\b(?:contingency|buffer|approvals?|(?:safety|cost)\s+margin)\b/i.test(text);
  if (includeContingency) {
    extractedFields.push("Included 5% contingency & approvals buffer");
  }

  return {
    input: {
      area,
      type,
      quality,
      locationTier,
      floors,
      includeContingency,
    },
    ...(targetBudgetInr !== undefined ? { targetBudgetInr } : {}),
    extractedFields,
    assumptions,
  };
}

/** Analyzes an estimate via deterministic BOQ scenarios and optional target budget. */
export function analyzeEstimateBudget(
  input: EstimateInput,
  targetBudgetInr?: number,
  precomputed?: EstimateResult
): BudgetAdvisory {
  const current = precomputed ?? calculateEstimate(input);

  const primaryMaterials = current.boqItems
    .filter((i) => i.key !== "otherMaterials")
    .sort((a, b) => b.cost - a.cost);
  const topDrivers = primaryMaterials
    .slice(0, 2)
    .map(
      (i) =>
        `${i.label}: ₹ ${i.cost.toLocaleString("en-IN")} (${
          i.quantity !== null
            ? `${i.quantity.toLocaleString("en-IN")} ${i.unit}`
            : i.unit
        })`
    );

  const materialsSharePct = Math.round(
    (current.costBreakdown.materials / current.totalCost) * 100
  );
  const labourSharePct = Math.round(
    (current.costBreakdown.labour / current.totalCost) * 100
  );

  let budgetStatus: BudgetAdvisory["budgetStatus"] = "none";
  let deltaFromBudgetInr: number | undefined;
  if (targetBudgetInr !== undefined && targetBudgetInr > 0) {
    deltaFromBudgetInr = current.totalCost - targetBudgetInr;
    if (current.totalCost <= targetBudgetInr) {
      budgetStatus = "within";
    } else if (current.totalCost <= targetBudgetInr * 1.05) {
      budgetStatus = "tight";
    } else {
      budgetStatus = "over";
    }
  }

  const recommendations: AdvisorRecommendation[] = [];

  // Quality step-down lever for cost savings.
  if (input.quality === "Premium" || input.quality === "Standard") {
    const lowerQuality: QualityType =
      input.quality === "Premium" ? "Standard" : "Basic";
    const lowerInput: EstimateInput = {
      ...input,
      quality: lowerQuality,
      customRatePerSqft: undefined,
    };
    const lowerEst = calculateEstimate(lowerInput);
    const deltaInr = lowerEst.totalCost - current.totalCost;
    if (deltaInr < 0) {
      recommendations.push({
        id: `quality-${lowerQuality.toLowerCase()}`,
        title: `Switch finishes from ${input.quality} to ${lowerQuality}`,
        description: `Saves ₹ ${Math.abs(deltaInr).toLocaleString(
          "en-IN"
        )} while retaining the same ${input.area.toLocaleString(
          "en-IN"
        )} sq.ft × ${input.floors}F structure.`,
        estimatedTotal: lowerEst.totalCost,
        deltaInr,
        suggestedInput: lowerInput,
      });
    }
  }

  // Budget-targeted scenarios when user supplies a target budget.
  if (targetBudgetInr !== undefined && targetBudgetInr > 0) {
    if (current.totalCost > targetBudgetInr) {
      const ratio = targetBudgetInr / current.totalCost;
      const targetArea = Math.max(
        200,
        Math.floor((input.area * ratio) / 10) * 10
      );
      if (targetArea < input.area) {
        const areaInput: EstimateInput = { ...input, area: targetArea };
        const areaEst = calculateEstimate(areaInput);
        recommendations.push({
          id: "fit-footprint",
          title: `Right-size footprint to ${targetArea.toLocaleString(
            "en-IN"
          )} sq.ft/floor`,
          description: `Brings total cost within your ₹ ${targetBudgetInr.toLocaleString(
            "en-IN"
          )} target (${areaEst.totalArea.toLocaleString(
            "en-IN"
          )} sq.ft total built-up).`,
          estimatedTotal: areaEst.totalCost,
          deltaInr: areaEst.totalCost - current.totalCost,
          suggestedInput: areaInput,
        });
      }

      if (input.floors > 1) {
        const phasedFloors = (input.floors - 1) as FloorCount;
        const phasedInput: EstimateInput = { ...input, floors: phasedFloors };
        const phasedEst = calculateEstimate(phasedInput);
        recommendations.push({
          id: "phased-floors",
          title: `Phase build at ${phasedFloors} ${
            phasedFloors === 1 ? "floor" : "floors"
          } initially`,
          description: `Reduces upfront outlay by ₹ ${(
            current.totalCost - phasedEst.totalCost
          ).toLocaleString("en-IN")} while designing columns for future expansion.`,
          estimatedTotal: phasedEst.totalCost,
          deltaInr: phasedEst.totalCost - current.totalCost,
          suggestedInput: phasedInput,
        });
      }
    } else {
      // Within budget: suggest quality upgrade or safety buffer if affordable.
      if (input.quality !== "Premium") {
        const nextQuality: QualityType =
          input.quality === "Basic" ? "Standard" : "Premium";
        const upgradeInput: EstimateInput = {
          ...input,
          quality: nextQuality,
          customRatePerSqft: undefined,
        };
        const upgradeEst = calculateEstimate(upgradeInput);
        if (upgradeEst.totalCost <= targetBudgetInr) {
          recommendations.push({
            id: `upgrade-${nextQuality.toLowerCase()}`,
            title: `Upgrade material tier to ${nextQuality} within budget`,
            description: `Leaves ₹ ${(
              targetBudgetInr - upgradeEst.totalCost
            ).toLocaleString("en-IN")} headroom under your target budget.`,
            estimatedTotal: upgradeEst.totalCost,
            deltaInr: upgradeEst.totalCost - current.totalCost,
            suggestedInput: upgradeInput,
          });
        }
      }

      if (!input.includeContingency) {
        const bufferedInput: EstimateInput = {
          ...input,
          includeContingency: true,
        };
        const bufferedEst = calculateEstimate(bufferedInput);
        if (bufferedEst.totalCost <= targetBudgetInr) {
          recommendations.push({
            id: "add-contingency",
            title: "Enable 5% contingency & approvals buffer",
            description: `Protects against steel/cement price fluctuations while staying ₹ ${(
              targetBudgetInr - bufferedEst.totalCost
            ).toLocaleString("en-IN")} under target.`,
            estimatedTotal: bufferedEst.totalCost,
            deltaInr: bufferedEst.totalCost - current.totalCost,
            suggestedInput: bufferedInput,
          });
        }
      }
    }
  }

  const summary = `Estimated total is ₹ ${current.totalCost.toLocaleString(
    "en-IN"
  )} for ${current.totalArea.toLocaleString("en-IN")} sq.ft (${
    current.type
  }, ${current.quality}, ${current.locationTier}). Materials account for ${materialsSharePct}% and labour ${labourSharePct}% of total cost.`;

  return {
    summary,
    topDrivers,
    budgetStatus,
    ...(targetBudgetInr !== undefined ? { targetBudgetInr } : {}),
    ...(deltaFromBudgetInr !== undefined ? { deltaFromBudgetInr } : {}),
    recommendations: recommendations.slice(0, 4),
    limitations: [
      "All figures are derived deterministically from BuildWise's indicative sq.ft rates and BOQ thumb-rules.",
      "Excludes land acquisition cost, deep piling/rock excavation, municipal stamp duties, and bespoke furnishings.",
      "Verify final structural quantities and contractor rates via an engineer site survey before execution.",
    ],
  };
}
