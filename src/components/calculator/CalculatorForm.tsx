import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { BookmarkCheck, Cloud, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../services/api";
import {
  estimatesApi,
  projectsApi,
  type EstimateRecord,
} from "../../services/buildwiseApi";
import {
  CONSTRUCTION_TYPES,
  FLOOR_OPTIONS,
  LOCATION_TIERS,
  LOCATION_TIER_CONFIG,
  QUALITY_TYPES,
  type ConstructionType,
  type FloorCount,
  type LocationTier,
  type QualityType,
} from "../../utils/constants";
import {
  calculateEstimate,
  type EstimateInput,
  type EstimateResult,
} from "../../utils/estimator";
import {
  deleteEstimateFromHistory,
  loadEstimateHistory,
  saveEstimateToHistory,
  type SavedEstimate,
} from "../../utils/history";
import {
  calculatorSchema,
  type CalculatorFormValues,
} from "../../utils/schemas";
import Select from "../common/Select";
import AiAdvisorPanel from "./AiAdvisorPanel";
import ResultCard, { type SaveEstimateOptions } from "./ResultCard";

function parseInitialParams(searchParams: URLSearchParams): {
  defaults: Partial<CalculatorFormValues>;
  autoResult: EstimateResult | null;
} {
  const rawArea = searchParams.get("area");
  const rawType = searchParams.get("type");
  const rawQuality = searchParams.get("quality");
  const rawLocation = searchParams.get("locationTier");
  const rawFloors = Number(searchParams.get("floors"));
  const rawContingency = searchParams.get("contingency");
  const rawCustomRate = searchParams.get("customRate");

  const type: ConstructionType = CONSTRUCTION_TYPES.includes(
    rawType as ConstructionType
  )
    ? (rawType as ConstructionType)
    : "Residential";

  const quality: QualityType = QUALITY_TYPES.includes(rawQuality as QualityType)
    ? (rawQuality as QualityType)
    : "Standard";

  const locationTier: LocationTier = LOCATION_TIERS.includes(
    rawLocation as LocationTier
  )
    ? (rawLocation as LocationTier)
    : "Tier 2 (City)";

  const floors: FloorCount = FLOOR_OPTIONS.includes(rawFloors as FloorCount)
    ? (rawFloors as FloorCount)
    : 1;

  const includeContingency = rawContingency === "1";
  const parsedArea = rawArea ? Number(rawArea) : NaN;
  const parsedCustomRate = rawCustomRate ? Number(rawCustomRate) : NaN;

  const defaults: Partial<CalculatorFormValues> = {
    type,
    quality,
    locationTier,
    floors,
    includeContingency,
    ...(Number.isFinite(parsedArea) && parsedArea > 0
      ? { area: parsedArea }
      : {}),
    ...(Number.isFinite(parsedCustomRate) && parsedCustomRate >= 500
      ? { customRatePerSqft: parsedCustomRate }
      : {}),
  };

  const validated = calculatorSchema.safeParse(defaults);
  return {
    defaults,
    autoResult: validated.success ? calculateEstimate(validated.data) : null,
  };
}

function toEstimateInput(result: EstimateResult): EstimateInput {
  return {
    area: result.area,
    type: result.type,
    quality: result.quality,
    locationTier: result.locationTier,
    floors: result.floors,
    includeContingency: result.includeContingency,
    ...(result.customRatePerSqft !== undefined
      ? { customRatePerSqft: result.customRatePerSqft }
      : {}),
  };
}

function CalculatorForm() {
  const [searchParams] = useSearchParams();
  const initial = useMemo(
    () => parseInitialParams(searchParams),
    [searchParams]
  );

  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [result, setResult] = useState<EstimateResult | null>(
    () => initial.autoResult
  );
  const [localHistory, setLocalHistory] = useState<SavedEstimate[]>(() =>
    loadEstimateHistory()
  );

  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: async () => (await projectsApi.list()).projects,
    enabled: Boolean(user),
  });

  const cloudEstimatesQuery = useQuery({
    queryKey: ["estimates"],
    queryFn: async () => (await estimatesApi.list()).estimates,
    enabled: Boolean(user),
  });

  const saveCloudMutation = useMutation({
    mutationFn: estimatesApi.create,
    onSuccess: (res) => {
      setResult(res.estimate.result);
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.success("Estimate verified and saved to your cloud account.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to save estimate."
      );
    },
  });

  const deleteCloudMutation = useMutation({
    mutationFn: estimatesApi.remove,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["estimates"] });
      toast.info("Estimate removed.");
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to delete estimate."
      );
    },
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CalculatorFormValues>({
    resolver: zodResolver(calculatorSchema),
    defaultValues: initial.defaults,
  });

  const onSubmit = (data: CalculatorFormValues) => {
    setResult(calculateEstimate(data));
  };

  const handleSaveCurrent = async (options?: SaveEstimateOptions) => {
    if (!result) return;
    if (user) {
      await saveCloudMutation.mutateAsync({
        label: options?.label,
        projectId: options?.projectId,
        input: toEstimateInput(result),
      });
      return;
    }

    const next = saveEstimateToHistory(result, options?.label);
    setLocalHistory(next);
    toast.success("Estimate saved to browser history.");
  };

  const handleLoadResult = (label: string, loaded: EstimateResult) => {
    reset({
      area: loaded.area,
      type: loaded.type,
      quality: loaded.quality,
      locationTier: loaded.locationTier,
      floors: loaded.floors,
      includeContingency: loaded.includeContingency,
      customRatePerSqft: loaded.customRatePerSqft,
    });
    setResult(loaded);
    toast.info(`Loaded "${label}"`);
  };

  const handleDeleteLocal = (id: string) => {
    setLocalHistory(deleteEstimateFromHistory(id));
  };

  const cloudList: EstimateRecord[] = cloudEstimatesQuery.data ?? [];

  return (
    <div className="mx-auto max-w-5xl min-w-0 space-y-6 sm:space-y-8">
      <AiAdvisorPanel
        currentInput={result ? toEstimateInput(result) : undefined}
        onApplyEstimate={(applied, label) => {
          reset({
            area: applied.area,
            type: applied.type,
            quality: applied.quality,
            locationTier: applied.locationTier,
            floors: applied.floors,
            includeContingency: applied.includeContingency,
            customRatePerSqft: applied.customRatePerSqft,
          });
          setResult(applied);
          if (label === "AI Scope Brief") {
            toast.info("Calculator updated from project brief.");
          }
        }}
      />

      <div className="rounded-2xl border border-bw-border bg-bw-surface p-5 shadow-xs sm:p-7 md:p-10">
        <div className="mb-8 border-b border-bw-border-subtle pb-6 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-bw-accent">
            BOQ Estimation Ledger
          </span>
          <h1 className="mt-2 font-display text-4xl font-normal text-bw-ink md:text-5xl">
            Construction Cost Calculator
          </h1>
          <p className="mt-3 text-sm text-bw-muted">
            Preliminary BOQ material estimate, cost distribution, and tier
            comparison using indicative Indian market rates.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="calc-area"
                className="mb-2 block text-sm font-medium text-bw-ink"
              >
                Plot / Floor Built-up Area (sq.ft)
              </label>
              <input
                id="calc-area"
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                placeholder="e.g. 1500"
                aria-invalid={Boolean(errors.area)}
                aria-describedby={errors.area ? "calc-area-error" : undefined}
                {...register("area", { valueAsNumber: true })}
                className="min-h-[44px] w-full rounded-lg border border-bw-input-border bg-bw-input px-4 py-3 font-mono text-sm tabular-nums text-bw-ink focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
              />
              {errors.area && (
                <p
                  id="calc-area-error"
                  role="alert"
                  className="mt-2 text-xs text-bw-danger"
                >
                  {errors.area.message}
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="calc-type"
                className="mb-2 block text-sm font-medium text-bw-ink"
              >
                Construction Type
              </label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select
                    id="calc-type"
                    size="lg"
                    value={field.value}
                    onChange={(v) => field.onChange(v as ConstructionType)}
                    options={CONSTRUCTION_TYPES.map((item) => ({
                      value: item,
                      label: item,
                    }))}
                  />
                )}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="calc-quality"
                className="mb-2 block text-sm font-medium text-bw-ink"
              >
                Material Quality
              </label>
              <Controller
                control={control}
                name="quality"
                render={({ field }) => (
                  <Select
                    id="calc-quality"
                    size="lg"
                    value={field.value}
                    onChange={(v) => field.onChange(v as QualityType)}
                    options={QUALITY_TYPES.map((item) => ({
                      value: item,
                      label: item,
                    }))}
                  />
                )}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="calc-location"
                className="mb-2 block text-sm font-medium text-bw-ink"
              >
                Location Tier
              </label>
              <Controller
                control={control}
                name="locationTier"
                render={({ field }) => (
                  <Select
                    id="calc-location"
                    size="lg"
                    value={field.value}
                    onChange={(v) => field.onChange(v as LocationTier)}
                    options={LOCATION_TIERS.map((tier) => ({
                      value: tier,
                      label: LOCATION_TIER_CONFIG[tier].label,
                    }))}
                  />
                )}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="calc-floors"
                className="mb-2 block text-sm font-medium text-bw-ink"
              >
                Number of Floors
              </label>
              <Controller
                control={control}
                name="floors"
                render={({ field }) => (
                  <Select
                    id="calc-floors"
                    size="lg"
                    value={String(field.value ?? 1)}
                    onChange={(v) => field.onChange(Number(v) as FloorCount)}
                    options={FLOOR_OPTIONS.map((floor) => ({
                      value: String(floor),
                      label: `${floor} ${floor === 1 ? "Floor" : "Floors"}`,
                    }))}
                  />
                )}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="calc-rate"
                className="mb-2 block text-sm font-medium text-bw-ink"
              >
                Custom Rate Override (₹/sq.ft, Optional)
              </label>
              <input
                id="calc-rate"
                type="number"
                inputMode="decimal"
                min="500"
                max="50000"
                step="any"
                placeholder="Leave blank for indicative rate"
                aria-invalid={Boolean(errors.customRatePerSqft)}
                aria-describedby={
                  errors.customRatePerSqft ? "calc-rate-error" : undefined
                }
                {...register("customRatePerSqft", {
                  setValueAs: (v: string) =>
                    v === "" ? undefined : Number(v),
                })}
                className="min-h-[44px] w-full rounded-lg border border-bw-input-border bg-bw-input px-4 py-3 font-mono text-sm tabular-nums text-bw-ink focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
              />
              {errors.customRatePerSqft && (
                <p
                  id="calc-rate-error"
                  role="alert"
                  className="mt-2 text-xs text-bw-danger"
                >
                  {errors.customRatePerSqft.message}
                </p>
              )}
            </div>
          </div>

          <label
            htmlFor="calc-contingency"
            className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl border border-bw-border bg-bw-soft px-4 py-3.5 text-sm text-bw-body-strong"
          >
            <input
              id="calc-contingency"
              type="checkbox"
              {...register("includeContingency")}
              className="h-4 w-4 accent-[#cc5b2b]"
            />
            <span className="font-medium">
              Include 5% Contingency &amp; Approvals Buffer
            </span>
          </label>

          <button
            type="submit"
            className="mt-7 min-h-[44px] w-full cursor-pointer rounded-lg bg-[#cc5b2b] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#b2491d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b] focus-visible:ring-offset-2"
          >
            Calculate Estimate
          </button>
        </form>
      </div>

      {result && (
        <ResultCard
          result={result}
          projects={projectsQuery.data ?? []}
          isCloudSignedIn={Boolean(user)}
          isSaving={saveCloudMutation.isPending}
          onSave={handleSaveCurrent}
        />
      )}

      {user ? (
        cloudList.length > 0 && (
          <div className="rounded-2xl border border-bw-border bg-bw-surface p-5 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-2xl font-normal text-bw-ink">
                <Cloud size={18} aria-hidden="true" className="text-bw-accent" />
                Cloud Saved Estimates
              </h2>
              <Link
                to="/dashboard"
                className="text-sm font-medium text-bw-accent hover:underline"
              >
                Manage Projects &amp; History →
              </Link>
            </div>

            <div className="divide-y divide-bw-border-subtle">
              {cloudList.slice(0, 5).map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <div className="font-medium text-bw-ink">{item.label}</div>
                    <div className="font-mono text-xs tabular-nums text-bw-muted">
                      ₹ {item.result.totalCost.toLocaleString("en-IN")} ·{" "}
                      {item.result.locationTier} · {item.result.duration}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Load ${item.label}`}
                      onClick={() => handleLoadResult(item.label, item.result)}
                      className="min-h-[36px] cursor-pointer rounded-lg border border-bw-border bg-bw-canvas px-3 py-1.5 text-xs font-medium text-bw-ink hover:bg-bw-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.label}`}
                      onClick={() => deleteCloudMutation.mutate(item._id)}
                      className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg p-1.5 text-bw-subtle hover:bg-bw-accent-soft hover:text-bw-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ) : (
        localHistory.length > 0 && (
          <div className="rounded-2xl border border-bw-border bg-bw-surface p-5 sm:p-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-2xl font-normal text-bw-ink">
                <BookmarkCheck size={18} aria-hidden="true" className="text-bw-accent" />
                Recent Saved Estimates (Browser)
              </h2>
              <div className="flex items-center gap-4 text-sm">
                <Link
                  to="/login"
                  className="font-medium text-bw-body hover:text-bw-accent"
                >
                  Sign in for cloud sync
                </Link>
                <Link
                  to="/dashboard"
                  className="font-medium text-bw-accent hover:underline"
                >
                  Open Dashboard →
                </Link>
              </div>
            </div>

            <div className="divide-y divide-bw-border-subtle">
              {localHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <div className="font-medium text-bw-ink">{item.label}</div>
                    <div className="font-mono text-xs tabular-nums text-bw-muted">
                      ₹ {item.result.totalCost.toLocaleString("en-IN")} ·{" "}
                      {item.result.locationTier} · {item.result.duration}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Load ${item.label}`}
                      onClick={() => handleLoadResult(item.label, item.result)}
                      className="min-h-[36px] cursor-pointer rounded-lg border border-bw-border bg-bw-canvas px-3 py-1.5 text-xs font-medium text-bw-ink hover:bg-bw-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.label}`}
                      onClick={() => handleDeleteLocal(item.id)}
                      className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg p-1.5 text-bw-subtle hover:bg-bw-accent-soft hover:text-bw-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default CalculatorForm;
