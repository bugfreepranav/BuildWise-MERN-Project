import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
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
    <div className="mx-auto max-w-5xl space-y-8">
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

      <div className="rounded-3xl bg-white p-8 shadow-xl md:p-10">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-slate-900">
            Construction Cost Calculator
          </h1>
          <p className="mt-3 text-slate-600">
            Preliminary BOQ material estimate, cost split, and tier comparison
            using indicative Indian market rates.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="calc-area" className="mb-2 block font-semibold">
                Plot / Floor Built-up Area (sq.ft)
              </label>
              <input
                id="calc-area"
                type="number"
                min="1"
                step="any"
                placeholder="e.g. 1500"
                {...register("area", { valueAsNumber: true })}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              />
              {errors.area && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                  {errors.area.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="calc-type" className="mb-2 block font-semibold">
                Construction Type
              </label>
              <select
                id="calc-type"
                {...register("type")}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              >
                {CONSTRUCTION_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="calc-quality"
                className="mb-2 block font-semibold"
              >
                Material Quality
              </label>
              <select
                id="calc-quality"
                {...register("quality")}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              >
                {QUALITY_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="calc-location"
                className="mb-2 block font-semibold"
              >
                Location Tier
              </label>
              <select
                id="calc-location"
                {...register("locationTier")}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              >
                {LOCATION_TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {LOCATION_TIER_CONFIG[tier].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-floors" className="mb-2 block font-semibold">
                Number of Floors
              </label>
              <select
                id="calc-floors"
                {...register("floors", { valueAsNumber: true })}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              >
                {FLOOR_OPTIONS.map((floor) => (
                  <option key={floor} value={floor}>
                    {floor} {floor === 1 ? "Floor" : "Floors"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-rate" className="mb-2 block font-semibold">
                Custom Rate Override (₹/sq.ft, Optional)
              </label>
              <input
                id="calc-rate"
                type="number"
                min="500"
                max="50000"
                step="any"
                placeholder="Leave blank for indicative rate"
                {...register("customRatePerSqft", {
                  setValueAs: (v: string) =>
                    v === "" ? undefined : Number(v),
                })}
                className="w-full rounded-xl border border-gray-300 p-4 focus:border-orange-500 focus:outline-none"
              />
              {errors.customRatePerSqft && (
                <p role="alert" className="mt-2 text-sm text-red-600">
                  {errors.customRatePerSqft.message}
                </p>
              )}
            </div>
          </div>

          <label
            htmlFor="calc-contingency"
            className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 p-4 text-slate-700"
          >
            <input
              id="calc-contingency"
              type="checkbox"
              {...register("includeContingency")}
              className="h-5 w-5 accent-orange-500"
            />
            <span className="font-medium">
              Include 5% Contingency &amp; Approvals Buffer
            </span>
          </label>

          <button
            type="submit"
            className="mt-8 w-full cursor-pointer rounded-xl bg-orange-500 p-4 text-lg font-bold text-white transition hover:bg-orange-600"
          >
            Calculate Estimate
          </button>
        </form>

        {result && (
          <ResultCard
            result={result}
            projects={projectsQuery.data ?? []}
            isCloudSignedIn={Boolean(user)}
            isSaving={saveCloudMutation.isPending}
            onSave={handleSaveCurrent}
          />
        )}
      </div>

      {user ? (
        cloudList.length > 0 && (
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <Cloud size={20} className="text-orange-500" />
                Cloud Saved Estimates
              </h2>
              <Link
                to="/dashboard"
                className="text-sm font-semibold text-orange-600 hover:underline"
              >
                Manage Projects &amp; History →
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {cloudList.slice(0, 5).map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <div className="font-semibold text-slate-900">
                      {item.label}
                    </div>
                    <div className="text-sm text-slate-500">
                      ₹ {item.result.totalCost.toLocaleString("en-IN")} ·{" "}
                      {item.result.locationTier} · {item.result.duration}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLoadResult(item.label, item.result)}
                      className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.label}`}
                      onClick={() => deleteCloudMutation.mutate(item._id)}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ) : (
        localHistory.length > 0 && (
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <BookmarkCheck size={20} className="text-orange-500" />
                Recent Saved Estimates (Browser)
              </h2>
              <div className="flex items-center gap-4 text-sm">
                <Link
                  to="/login"
                  className="font-semibold text-slate-700 hover:text-orange-600"
                >
                  Sign in for cloud sync
                </Link>
                <Link
                  to="/dashboard"
                  className="font-semibold text-orange-600 hover:underline"
                >
                  Open Dashboard →
                </Link>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {localHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <div className="font-semibold text-slate-900">
                      {item.label}
                    </div>
                    <div className="text-sm text-slate-500">
                      ₹ {item.result.totalCost.toLocaleString("en-IN")} ·{" "}
                      {item.result.locationTier} · {item.result.duration}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLoadResult(item.label, item.result)}
                      className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.label}`}
                      onClick={() => handleDeleteLocal(item.id)}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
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
