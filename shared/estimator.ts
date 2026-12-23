import {
  CONSTRUCTION_TYPE_CONFIG,
  CONTINGENCY_RATE,
  COST_PER_SQFT,
  FLOOR_MULTIPLIER,
  LOCATION_TIER_CONFIG,
  MATERIAL_BASE_RATES,
  QUALITY_TYPES,
  type ConstructionType,
  type FloorCount,
  type LocationTier,
  type QualityType,
} from "./domain.js";

export interface EstimateInput {
  area: number;
  type: ConstructionType;
  quality: QualityType;
  locationTier: LocationTier;
  floors: FloorCount;
  includeContingency: boolean;
  customRatePerSqft?: number;
}

export interface MaterialQuantities {
  cement: number;
  steel: number;
  bricks: number;
  sand: number;
  aggregate: number;
}

export interface BoqItem {
  key: keyof MaterialQuantities | "otherMaterials";
  label: string;
  quantity: number | null;
  unit: string;
  unitRate: number | null;
  cost: number;
}

export interface CostBreakdown {
  materials: number;
  labour: number;
  finishing: number;
  mepAndMisc: number;
  contingency: number;
}

export interface TierComparisonItem {
  quality: QualityType;
  effectiveRatePerSqft: number;
  totalCost: number;
  duration: string;
  cementBags: number;
  steelKg: number;
}

export interface EstimateResult extends EstimateInput {
  totalArea: number;
  effectiveRatePerSqft: number;
  isCustomRate: boolean;
  baseCost: number;
  contingencyCost: number;
  totalCost: number;
  duration: string;
  materials: MaterialQuantities;
  costBreakdown: CostBreakdown;
  boqItems: BoqItem[];
  tierComparison: TierComparisonItem[];
}

function estimateDuration(totalArea: number, durationFactor: number): string {
  const scaledArea = totalArea * durationFactor;
  if (scaledArea < 1000) return "6 - 8 Months";
  if (scaledArea < 2200) return "8 - 12 Months";
  if (scaledArea < 4500) return "12 - 18 Months";
  return "18 - 24 Months";
}

function buildCoreEstimate(
  input: EstimateInput
): Omit<EstimateResult, "tierComparison"> {
  const {
    area,
    type,
    quality,
    locationTier,
    floors,
    includeContingency,
    customRatePerSqft,
  } = input;

  const typeCfg = CONSTRUCTION_TYPE_CONFIG[type];
  const cityMultiplier = LOCATION_TIER_CONFIG[locationTier].multiplier;
  const totalArea = area * floors;

  const isCustomRate =
    typeof customRatePerSqft === "number" && Number.isFinite(customRatePerSqft);

  const effectiveRatePerSqft = Math.round(
    isCustomRate
      ? customRatePerSqft
      : COST_PER_SQFT[quality] * typeCfg.rateMultiplier * cityMultiplier
  );

  const baseCost = Math.round(
    area * effectiveRatePerSqft * FLOOR_MULTIPLIER[floors]
  );

  const contingencyCost = includeContingency
    ? Math.round(baseCost * CONTINGENCY_RATE)
    : 0;
  const totalCost = baseCost + contingencyCost;

  const materialsBudget = Math.round(baseCost * typeCfg.costShares.materials);
  const labour = Math.round(baseCost * typeCfg.costShares.labour);
  const finishing = Math.round(baseCost * typeCfg.costShares.finishing);
  const mepAndMisc = baseCost - materialsBudget - labour - finishing;

  const costBreakdown: CostBreakdown = {
    materials: materialsBudget,
    labour,
    finishing,
    mepAndMisc,
    contingency: contingencyCost,
  };

  const factors = typeCfg.materialFactors;
  const materials: MaterialQuantities = {
    cement: Math.ceil(totalArea * factors.cement),
    steel: Math.ceil(totalArea * factors.steel),
    bricks: Math.ceil(totalArea * factors.bricks),
    sand: Math.ceil(totalArea * factors.sand),
    aggregate: Math.ceil(totalArea * factors.aggregate),
  };

  const baseRates = MATERIAL_BASE_RATES[quality];
  const rawSpecs: Array<{
    key: keyof MaterialQuantities;
    label: string;
    quantity: number;
    unit: string;
    rate: number;
  }> = [
    {
      key: "cement",
      label: "Cement",
      quantity: materials.cement,
      unit: "Bags",
      rate: Math.round(baseRates.cement * cityMultiplier),
    },
    {
      key: "steel",
      label: "Steel",
      quantity: materials.steel,
      unit: "Kg",
      rate: Math.round(baseRates.steel * cityMultiplier),
    },
    {
      key: "bricks",
      label: "Bricks",
      quantity: materials.bricks,
      unit: "Units",
      rate: Math.round(baseRates.bricks * cityMultiplier),
    },
    {
      key: "sand",
      label: "Sand",
      quantity: materials.sand,
      unit: "cu.ft",
      rate: Math.round(baseRates.sand * cityMultiplier),
    },
    {
      key: "aggregate",
      label: "Aggregate",
      quantity: materials.aggregate,
      unit: "cu.ft",
      rate: Math.round(baseRates.aggregate * cityMultiplier),
    },
  ];

  const rawCosts = rawSpecs.map((item) => item.quantity * item.rate);
  const rawSum = rawCosts.reduce((sum, cost) => sum + cost, 0);
  const scaleRatio =
    rawSum > materialsBudget && rawSum > 0 ? materialsBudget / rawSum : 1;

  const boqItems: BoqItem[] = rawSpecs.map((item, idx) => {
    const cost = Math.round(rawCosts[idx] * scaleRatio);
    return {
      key: item.key,
      label: item.label,
      quantity: item.quantity,
      unit: item.unit,
      unitRate:
        scaleRatio === 1 ? item.rate : Math.round(cost / item.quantity),
      cost,
    };
  });

  // Keep scaled grey-structure items from exceeding materialsBudget due to per-line rounding.
  let overflow =
    boqItems.reduce((sum, item) => sum + item.cost, 0) - materialsBudget;
  while (overflow > 0) {
    let largestIdx = -1;
    for (let i = 0; i < boqItems.length; i += 1) {
      if (
        boqItems[i].cost > 0 &&
        (largestIdx === -1 || boqItems[i].cost > boqItems[largestIdx].cost)
      ) {
        largestIdx = i;
      }
    }
    if (largestIdx === -1) break;
    const item = boqItems[largestIdx];
    item.cost -= 1;
    if (scaleRatio !== 1 && item.quantity) {
      item.unitRate = Math.round(item.cost / item.quantity);
    }
    overflow -= 1;
  }

  const greyStructureTotal = boqItems.reduce((sum, item) => sum + item.cost, 0);
  const remainingMaterialsCost = Math.max(
    0,
    materialsBudget - greyStructureTotal
  );

  boqItems.push({
    key: "otherMaterials",
    label: "Plumbing, Electrical & Hardware",
    quantity: null,
    unit: "Lump Sum",
    unitRate: null,
    cost: remainingMaterialsCost,
  });

  return {
    area,
    type,
    quality,
    locationTier,
    floors,
    includeContingency,
    customRatePerSqft: isCustomRate ? customRatePerSqft : undefined,
    totalArea,
    effectiveRatePerSqft,
    isCustomRate,
    baseCost,
    contingencyCost,
    totalCost,
    duration: estimateDuration(totalArea, typeCfg.durationFactor),
    materials,
    costBreakdown,
    boqItems,
  };
}

/** Calculates itemized construction estimate, BOQ costs, and quality-tier comparisons. */
export function calculateEstimate(input: EstimateInput): EstimateResult {
  const primary = buildCoreEstimate(input);

  const tierComparison: TierComparisonItem[] = QUALITY_TYPES.map((q) => {
    const tierEst = buildCoreEstimate({
      ...input,
      quality: q,
      customRatePerSqft: undefined,
    });
    return {
      quality: q,
      effectiveRatePerSqft: tierEst.effectiveRatePerSqft,
      totalCost: tierEst.totalCost,
      duration: tierEst.duration,
      cementBags: tierEst.materials.cement,
      steelKg: tierEst.materials.steel,
    };
  });

  return {
    ...primary,
    tierComparison,
  };
}
