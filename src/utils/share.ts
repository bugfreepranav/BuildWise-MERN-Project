import type { EstimateResult } from "./estimator";
import { calculatorSchema, type CalculatorFormValues } from "./schemas";

const MAX_SHARE_LABEL_LENGTH = 140;

export type ParsedShareProposal =
  | { ok: true; input: CalculatorFormValues; label: string | null }
  | { ok: false; error: string };

/** Builds a stateless read-only /share proposal URL from validated estimate parameters. */
export function buildShareProposalPath(
  result: Pick<
    EstimateResult,
    | "area"
    | "type"
    | "quality"
    | "locationTier"
    | "floors"
    | "includeContingency"
    | "customRatePerSqft"
  >,
  label?: string
): string {
  const search = new URLSearchParams();
  search.set("area", String(result.area));
  search.set("type", result.type);
  search.set("quality", result.quality);
  search.set("locationTier", result.locationTier);
  search.set("floors", String(result.floors));
  search.set("contingency", result.includeContingency ? "1" : "0");
  if (result.customRatePerSqft !== undefined) {
    search.set("customRate", String(result.customRatePerSqft));
  }
  const cleanLabel = label?.trim().slice(0, MAX_SHARE_LABEL_LENGTH);
  if (cleanLabel) {
    search.set("label", cleanLabel);
  }
  return `/share?${search.toString()}`;
}

/** Validates /share query parameters and ignores any untrusted total/cost params. */
export function parseShareProposalParams(
  searchParams: URLSearchParams
): ParsedShareProposal {
  const rawArea = searchParams.get("area");
  const rawType = searchParams.get("type");
  const rawQuality = searchParams.get("quality");
  const rawLocation = searchParams.get("locationTier");
  const rawFloors = searchParams.get("floors");
  const rawContingency = searchParams.get("contingency");
  const rawCustomRate = searchParams.get("customRate");

  if (!rawArea || !rawType || !rawQuality || !rawLocation || !rawFloors) {
    return {
      ok: false,
      error: "This share link is missing required estimate parameters.",
    };
  }

  const parsedArea = Number(rawArea);
  const parsedFloors = Number(rawFloors);
  const parsedCustomRate =
    rawCustomRate !== null && rawCustomRate.trim() !== ""
      ? Number(rawCustomRate)
      : undefined;

  const validated = calculatorSchema.safeParse({
    area: parsedArea,
    type: rawType,
    quality: rawQuality,
    locationTier: rawLocation,
    floors: parsedFloors,
    includeContingency: rawContingency === "1",
    ...(parsedCustomRate !== undefined
      ? { customRatePerSqft: parsedCustomRate }
      : {}),
  });

  if (!validated.success) {
    return {
      ok: false,
      error:
        validated.error.issues[0]?.message ??
        "This share link contains invalid estimate parameters.",
    };
  }

  const rawLabel = searchParams.get("label")?.trim() ?? "";
  const label = rawLabel ? rawLabel.slice(0, MAX_SHARE_LABEL_LENGTH) : null;

  return { ok: true, input: validated.data, label };
}
