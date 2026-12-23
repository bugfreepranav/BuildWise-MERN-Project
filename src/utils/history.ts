import type {
  ConstructionType,
  FloorCount,
  LocationTier,
  QualityType,
} from "./constants";
import type { EstimateResult } from "./estimator";

export const ESTIMATE_HISTORY_STORAGE_KEY = "buildwise_estimate_history_v1";
const MAX_HISTORY_ITEMS = 10;

export interface SavedEstimate {
  id: string;
  label: string;
  createdAt: string;
  result: EstimateResult;
}

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `est_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Builds a clean /calculator URL pre-populated with estimate inputs. */
export function buildCalculatorUrl(params: {
  area?: number;
  type?: ConstructionType;
  quality?: QualityType;
  locationTier?: LocationTier;
  floors?: FloorCount;
  includeContingency?: boolean;
  customRatePerSqft?: number;
}): string {
  const search = new URLSearchParams();
  if (params.area !== undefined) search.set("area", String(params.area));
  if (params.type) search.set("type", params.type);
  if (params.quality) search.set("quality", params.quality);
  if (params.locationTier) search.set("locationTier", params.locationTier);
  if (params.floors !== undefined) search.set("floors", String(params.floors));
  if (params.includeContingency !== undefined) {
    search.set("contingency", params.includeContingency ? "1" : "0");
  }
  if (params.customRatePerSqft !== undefined) {
    search.set("customRate", String(params.customRatePerSqft));
  }
  const qs = search.toString();
  return qs ? `/calculator?${qs}` : "/calculator";
}

function isValidSavedEstimate(item: unknown): item is SavedEstimate {
  if (!item || typeof item !== "object") return false;
  const candidate = item as Record<string, unknown>;
  const result = candidate.result as Record<string, unknown> | null | undefined;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.label === "string" &&
    typeof candidate.createdAt === "string" &&
    Boolean(result && typeof result === "object") &&
    typeof result!.totalCost === "number" &&
    Number.isFinite(result!.totalCost) &&
    Array.isArray(result!.boqItems) &&
    Array.isArray(result!.tierComparison) &&
    Boolean(result!.materials && typeof result!.materials === "object") &&
    Boolean(result!.costBreakdown && typeof result!.costBreakdown === "object")
  );
}

/** Reads saved estimates from localStorage safely. */
export function loadEstimateHistory(): SavedEstimate[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ESTIMATE_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSavedEstimate);
  } catch {
    return [];
  }
}

function writeHistory(items: SavedEstimate[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      ESTIMATE_HISTORY_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage quota or private-mode access errors gracefully.
  }
}

/** Saves an estimate snapshot at the top of local history. */
export function saveEstimateToHistory(
  result: EstimateResult,
  customLabel?: string
): SavedEstimate[] {
  const label =
    customLabel?.trim() ||
    `${result.area.toLocaleString("en-IN")} sq.ft · ${result.floors}F ${result.type} (${result.quality})`;

  const entry: SavedEstimate = {
    id: createId(),
    label,
    createdAt: new Date().toISOString(),
    result,
  };

  const next = [entry, ...loadEstimateHistory()].slice(0, MAX_HISTORY_ITEMS);
  writeHistory(next);
  return next;
}

/** Removes one saved estimate by id. */
export function deleteEstimateFromHistory(id: string): SavedEstimate[] {
  const next = loadEstimateHistory().filter((item) => item.id !== id);
  writeHistory(next);
  return next;
}

/** Clears all locally saved estimates. */
export function clearEstimateHistory(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ESTIMATE_HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
