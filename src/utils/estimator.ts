import {
  COST_PER_SQFT,
  FLOOR_MULTIPLIER,
  type ConstructionType,
  type FloorCount,
  type QualityType,
} from "./constants";

export interface EstimateInput {
  area: number;
  type: ConstructionType;
  quality: QualityType;
  floors: FloorCount;
}

export interface MaterialQuantities {
  cement: number;
  steel: number;
  bricks: number;
  sand: number;
  aggregate: number;
}

export interface EstimateResult extends EstimateInput {
  totalArea: number;
  totalCost: number;
  duration: string;
  materials: MaterialQuantities;
}

/** Calculates preliminary construction cost, duration, and material quantities. */
export function calculateEstimate(input: EstimateInput): EstimateResult {
  const { area, type, quality, floors } = input;
  const totalArea = area * floors;

  const totalCost = Math.round(
    area * COST_PER_SQFT[quality] * FLOOR_MULTIPLIER[floors]
  );

  const materials: MaterialQuantities = {
    cement: Math.ceil(totalArea * 0.4), // Bags
    steel: Math.ceil(totalArea * 4), // Kg
    bricks: Math.ceil(totalArea * 8), // Bricks
    sand: Math.ceil(totalArea * 1.8), // cu.ft
    aggregate: Math.ceil(totalArea * 1.5), // cu.ft
  };

  let duration: string;
  if (totalArea < 1000) {
    duration = "6 - 8 Months";
  } else if (totalArea < 2000) {
    duration = "8 - 12 Months";
  } else {
    duration = "12 - 18 Months";
  }

  return {
    area,
    type,
    quality,
    floors,
    totalArea,
    totalCost,
    duration,
    materials,
  };
}
