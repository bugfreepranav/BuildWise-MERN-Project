import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import ResultCard from "./ResultCard";
import {
  CONSTRUCTION_TYPES,
  FLOOR_OPTIONS,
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
      floors: 1,
    },
  });

  const onSubmit = (data: CalculatorFormValues) => {
    setResult(calculateEstimate(data));
  };

  return (
    <div className="mx-auto max-w-5xl rounded-3xl bg-white p-10 shadow-xl">
      <h1 className="mb-10 text-center text-4xl font-bold text-slate-900">
        Construction Cost Calculator
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="calc-area" className="mb-2 block font-semibold">
              Area (sq.ft)
            </label>
            <input
              id="calc-area"
              type="number"
              min="1"
              step="any"
              placeholder="Enter Area"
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
        </div>

        <button
          type="submit"
          className="mt-10 w-full cursor-pointer rounded-xl bg-orange-500 p-4 text-lg font-bold text-white transition hover:bg-orange-600"
        >
          Calculate Cost
        </button>
      </form>

      {result && <ResultCard result={result} />}
    </div>
  );
}

export default CalculatorForm;
