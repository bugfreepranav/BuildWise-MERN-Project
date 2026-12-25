import type { EstimateResult } from "./estimator";

export interface ComparableEstimate {
  id: string;
  label: string;
  projectName?: string | null;
  result: EstimateResult;
}

export interface CompareRow {
  key: string;
  label: string;
  valueA: string;
  valueB: string;
  deltaText: string;
  deltaDirection: "higher" | "lower" | "same";
}

export interface EstimateComparison {
  totalCostDiff: number;
  totalCostPct: number | null;
  rows: CompareRow[];
}

function directionOf(diff: number): CompareRow["deltaDirection"] {
  if (diff > 0) return "higher";
  if (diff < 0) return "lower";
  return "same";
}

function formatInr(value: number): string {
  return `₹ ${value.toLocaleString("en-IN")}`;
}

function formatSignedInr(diff: number): string {
  if (diff === 0) return "—";
  const sign = diff > 0 ? "+" : "-";
  return `${sign}₹ ${Math.abs(diff).toLocaleString("en-IN")}`;
}

function formatSignedQty(diff: number, unit: string): string {
  if (diff === 0) return "—";
  const sign = diff > 0 ? "+" : "-";
  return `${sign}${Math.abs(diff).toLocaleString("en-IN")} ${unit}`;
}

/** Builds structured side-by-side comparison rows and B-minus-A deltas for two estimates. */
export function buildEstimateComparison(
  a: EstimateResult,
  b: EstimateResult
): EstimateComparison {
  const totalCostDiff = b.totalCost - a.totalCost;
  const totalCostPct =
    a.totalCost > 0
      ? Number(((totalCostDiff / a.totalCost) * 100).toFixed(1))
      : null;
  const rateDiff = b.effectiveRatePerSqft - a.effectiveRatePerSqft;
  const areaDiff = b.totalArea - a.totalArea;

  const pctSuffix =
    totalCostPct !== null && totalCostDiff !== 0
      ? ` (${totalCostPct > 0 ? "+" : ""}${totalCostPct}%)`
      : "";

  const rows: CompareRow[] = [
    {
      key: "totalCost",
      label: "Estimated Total Cost",
      valueA: formatInr(a.totalCost),
      valueB: formatInr(b.totalCost),
      deltaText: `${formatSignedInr(totalCostDiff)}${pctSuffix}`,
      deltaDirection: directionOf(totalCostDiff),
    },
    {
      key: "effectiveRate",
      label: "Effective Rate / sq.ft",
      valueA: `${formatInr(a.effectiveRatePerSqft)} / sq.ft`,
      valueB: `${formatInr(b.effectiveRatePerSqft)} / sq.ft`,
      deltaText:
        rateDiff === 0 ? "—" : `${formatSignedInr(rateDiff)} / sq.ft`,
      deltaDirection: directionOf(rateDiff),
    },
    {
      key: "totalArea",
      label: "Total Built-up Area",
      valueA: `${a.totalArea.toLocaleString("en-IN")} sq.ft`,
      valueB: `${b.totalArea.toLocaleString("en-IN")} sq.ft`,
      deltaText: formatSignedQty(areaDiff, "sq.ft"),
      deltaDirection: directionOf(areaDiff),
    },
    {
      key: "scope",
      label: "Type / Quality / Floors",
      valueA: `${a.type} · ${a.quality} · ${a.floors}F`,
      valueB: `${b.type} · ${b.quality} · ${b.floors}F`,
      deltaText:
        a.type === b.type && a.quality === b.quality && a.floors === b.floors
          ? "Same"
          : "Changed",
      deltaDirection: "same",
    },
    {
      key: "locationDuration",
      label: "Location & Duration",
      valueA: `${a.locationTier} · ${a.duration}`,
      valueB: `${b.locationTier} · ${b.duration}`,
      deltaText:
        a.locationTier === b.locationTier && a.duration === b.duration
          ? "Same"
          : "Changed",
      deltaDirection: "same",
    },
    {
      key: "materials",
      label: "Materials Cost",
      valueA: formatInr(a.costBreakdown.materials),
      valueB: formatInr(b.costBreakdown.materials),
      deltaText: formatSignedInr(
        b.costBreakdown.materials - a.costBreakdown.materials
      ),
      deltaDirection: directionOf(
        b.costBreakdown.materials - a.costBreakdown.materials
      ),
    },
    {
      key: "labour",
      label: "Labour Cost",
      valueA: formatInr(a.costBreakdown.labour),
      valueB: formatInr(b.costBreakdown.labour),
      deltaText: formatSignedInr(
        b.costBreakdown.labour - a.costBreakdown.labour
      ),
      deltaDirection: directionOf(
        b.costBreakdown.labour - a.costBreakdown.labour
      ),
    },
    {
      key: "finishing",
      label: "Finishing Cost",
      valueA: formatInr(a.costBreakdown.finishing),
      valueB: formatInr(b.costBreakdown.finishing),
      deltaText: formatSignedInr(
        b.costBreakdown.finishing - a.costBreakdown.finishing
      ),
      deltaDirection: directionOf(
        b.costBreakdown.finishing - a.costBreakdown.finishing
      ),
    },
    {
      key: "mepAndMisc",
      label: "MEP & Miscellaneous",
      valueA: formatInr(a.costBreakdown.mepAndMisc),
      valueB: formatInr(b.costBreakdown.mepAndMisc),
      deltaText: formatSignedInr(
        b.costBreakdown.mepAndMisc - a.costBreakdown.mepAndMisc
      ),
      deltaDirection: directionOf(
        b.costBreakdown.mepAndMisc - a.costBreakdown.mepAndMisc
      ),
    },
    {
      key: "contingency",
      label: "Contingency (5%)",
      valueA: formatInr(a.costBreakdown.contingency),
      valueB: formatInr(b.costBreakdown.contingency),
      deltaText: formatSignedInr(
        b.costBreakdown.contingency - a.costBreakdown.contingency
      ),
      deltaDirection: directionOf(
        b.costBreakdown.contingency - a.costBreakdown.contingency
      ),
    },
    {
      key: "cement",
      label: "Cement",
      valueA: `${a.materials.cement.toLocaleString("en-IN")} Bags`,
      valueB: `${b.materials.cement.toLocaleString("en-IN")} Bags`,
      deltaText: formatSignedQty(b.materials.cement - a.materials.cement, "Bags"),
      deltaDirection: directionOf(b.materials.cement - a.materials.cement),
    },
    {
      key: "steel",
      label: "Steel",
      valueA: `${a.materials.steel.toLocaleString("en-IN")} Kg`,
      valueB: `${b.materials.steel.toLocaleString("en-IN")} Kg`,
      deltaText: formatSignedQty(b.materials.steel - a.materials.steel, "Kg"),
      deltaDirection: directionOf(b.materials.steel - a.materials.steel),
    },
    {
      key: "bricks",
      label: "Bricks",
      valueA: `${a.materials.bricks.toLocaleString("en-IN")} Units`,
      valueB: `${b.materials.bricks.toLocaleString("en-IN")} Units`,
      deltaText: formatSignedQty(
        b.materials.bricks - a.materials.bricks,
        "Units"
      ),
      deltaDirection: directionOf(b.materials.bricks - a.materials.bricks),
    },
  ];

  return { totalCostDiff, totalCostPct, rows };
}

/** Keeps left/right selection valid after list changes (deletes, project filter switches). */
export function resolveCompareIds(
  items: readonly ComparableEstimate[],
  leftId: string,
  rightId: string
): { left: ComparableEstimate; right: ComparableEstimate } | null {
  if (items.length < 2) return null;
  const left = items.find((i) => i.id === leftId) ?? items[0];
  const rightCandidate = items.find((i) => i.id === rightId);
  const right =
    rightCandidate && rightCandidate.id !== left.id
      ? rightCandidate
      : (items.find((i) => i.id !== left.id) ?? items[1]);
  return { left, right };
}
