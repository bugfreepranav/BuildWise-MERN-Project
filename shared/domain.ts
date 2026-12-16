export const CONSTRUCTION_TYPES = [
  "Residential",
  "Villa / Duplex",
  "Commercial",
] as const;
export type ConstructionType = (typeof CONSTRUCTION_TYPES)[number];

export const QUALITY_TYPES = ["Basic", "Standard", "Premium"] as const;
export type QualityType = (typeof QUALITY_TYPES)[number];

export const LOCATION_TIERS = [
  "Tier 1 (Metro)",
  "Tier 2 (City)",
  "Tier 3 (Town)",
] as const;
export type LocationTier = (typeof LOCATION_TIERS)[number];

export const LOCATION_TIER_CONFIG: Record<
  LocationTier,
  { label: string; multiplier: number }
> = {
  "Tier 1 (Metro)": {
    label: "Tier 1 — Metro (Delhi, Mumbai, Bengaluru)",
    multiplier: 1.18,
  },
  "Tier 2 (City)": {
    label: "Tier 2 — City (Ranchi, Jamshedpur, Jaipur)",
    multiplier: 1.0,
  },
  "Tier 3 (Town)": {
    label: "Tier 3 — Town / Semi-Urban",
    multiplier: 0.9,
  },
};

export const FLOOR_OPTIONS = [1, 2, 3, 4, 5] as const;
export type FloorCount = (typeof FLOOR_OPTIONS)[number];

export const COST_PER_SQFT: Record<QualityType, number> = {
  Basic: 1800,
  Standard: 2200,
  Premium: 2800,
};

export const FLOOR_MULTIPLIER: Record<FloorCount, number> = {
  1: 1,
  2: 1.95,
  3: 2.9,
  4: 3.88,
  5: 4.88,
};

export interface ConstructionTypeConfig {
  rateMultiplier: number;
  durationFactor: number;
  materialFactors: {
    cement: number;
    steel: number;
    bricks: number;
    sand: number;
    aggregate: number;
  };
  costShares: {
    materials: number;
    labour: number;
    finishing: number;
    mepAndMisc: number;
  };
}

export const CONSTRUCTION_TYPE_CONFIG: Record<
  ConstructionType,
  ConstructionTypeConfig
> = {
  Residential: {
    rateMultiplier: 1.0,
    durationFactor: 1.0,
    materialFactors: {
      cement: 0.4,
      steel: 4.0,
      bricks: 8,
      sand: 1.8,
      aggregate: 1.5,
    },
    costShares: {
      materials: 0.55,
      labour: 0.25,
      finishing: 0.15,
      mepAndMisc: 0.05,
    },
  },
  "Villa / Duplex": {
    rateMultiplier: 1.12,
    durationFactor: 1.1,
    materialFactors: {
      cement: 0.42,
      steel: 4.3,
      bricks: 8.5,
      sand: 1.9,
      aggregate: 1.6,
    },
    costShares: {
      materials: 0.52,
      labour: 0.23,
      finishing: 0.19,
      mepAndMisc: 0.06,
    },
  },
  Commercial: {
    rateMultiplier: 1.25,
    durationFactor: 1.2,
    materialFactors: {
      cement: 0.48,
      steel: 5.2,
      bricks: 9,
      sand: 2.1,
      aggregate: 1.8,
    },
    costShares: {
      materials: 0.5,
      labour: 0.22,
      finishing: 0.16,
      mepAndMisc: 0.12,
    },
  },
};

export const MATERIAL_BASE_RATES: Record<
  QualityType,
  {
    cement: number;
    steel: number;
    bricks: number;
    sand: number;
    aggregate: number;
  }
> = {
  Basic: { cement: 390, steel: 65, bricks: 8, sand: 52, aggregate: 42 },
  Standard: { cement: 420, steel: 70, bricks: 9, sand: 60, aggregate: 48 },
  Premium: { cement: 460, steel: 76, bricks: 11, sand: 70, aggregate: 56 },
};

export const CONTINGENCY_RATE = 0.05;
