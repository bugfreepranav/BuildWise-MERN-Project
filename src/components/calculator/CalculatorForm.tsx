import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ResultCard from "./ResultCard";
import {
  CONSTRUCTION_TYPES,
  FLOOR_OPTIONS,
  LOCATION_TIERS,
  LOCATION_TIER_CONFIG,
  QUALITY_TYPES,
} from "../../utils/constants";
import { calculateEstimate, type EstimateResult } from "../../utils/estimator";
import {
  calculatorSchema,
  type CalculatorFormValues,
} from "../../utils/schemas";

function CalculatorForm() {
  const [result, setResult] = useState<EstimateResult | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CalculatorFormValues>({
    resolver: zodResolver(calculatorSchema),
    defaultValues: {
      type: "Residential",
      quality: "Standard",
      locationTier: "Tier 2 (City)",
      floors: 1,
      includeContingency: false,
    },
  });

  const onSubmit = (data: CalculatorFormValues) => {
    setResult(calculateEstimate(data));
  };

  return (
    <div className="mx-auto max-w-5xl rounded-3xl bg-white p-8 shadow-xl md:p-10">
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
            <label htmlFor="calc-quality" className="mb-2 block font-semibold">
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
            <label htmlFor="calc-location" className="mb-2 block font-semibold">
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
                setValueAs: (v: string) => (v === "" ? undefined : Number(v)),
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

      {result && <ResultCard result={result} />}
    </div>
  );
}

export default CalculatorForm;
