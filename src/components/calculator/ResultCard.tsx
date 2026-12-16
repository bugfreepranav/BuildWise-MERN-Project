import { useRef } from "react";
import type { Chart as ChartJS } from "chart.js";
import { Bookmark } from "lucide-react";
import CostPieChart from "./CostPieChart";
import MaterialBarChart from "./MaterialBarChart";
import DownloadPDF from "./DownloadPDF";
import type { EstimateResult } from "../../utils/estimator";

interface ResultCardProps {
  result: EstimateResult;
  onSave?: () => void;
}

function ResultCard({ result, onSave }: ResultCardProps) {
  const pieChartRef = useRef<ChartJS<"pie"> | undefined>(undefined);
  const barChartRef = useRef<ChartJS<"bar"> | undefined>(undefined);

  const {
    totalCost,
    baseCost,
    contingencyCost,
    area,
    totalArea,
    quality,
    type,
    locationTier,
    floors,
    duration,
    effectiveRatePerSqft,
    isCustomRate,
    costBreakdown,
    boqItems,
    tierComparison,
  } = result;

  return (
    <div className="mt-10 space-y-8 rounded-3xl bg-slate-100 p-6 shadow-lg md:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Estimated Project Cost
          </h2>
          <div className="mt-2 text-4xl font-extrabold text-green-600 md:text-5xl">
            ₹ {totalCost.toLocaleString("en-IN")}
          </div>
          {contingencyCost > 0 && (
            <p className="mt-2 text-sm text-slate-600">
              Base: ₹ {baseCost.toLocaleString("en-IN")} + 5% Contingency: ₹{" "}
              {contingencyCost.toLocaleString("en-IN")}
            </p>
          )}
        </div>

        <div className="rounded-2xl bg-white px-5 py-3 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {isCustomRate ? "Custom Rate" : "Indicative Rate"}
          </div>
          <div className="text-xl font-bold text-slate-900">
            ₹ {effectiveRatePerSqft.toLocaleString("en-IN")} / sq.ft
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow">
        <h3 className="mb-4 text-xl font-bold text-slate-900">
          Project Parameters
        </h3>
        <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <strong>Footprint Area:</strong> {area.toLocaleString("en-IN")} sq.ft
          </div>
          <div>
            <strong>Total Built-up:</strong>{" "}
            {totalArea.toLocaleString("en-IN")} sq.ft
          </div>
          <div>
            <strong>Floors:</strong> {floors}
          </div>
          <div>
            <strong>Type:</strong> {type}
          </div>
          <div>
            <strong>Quality Tier:</strong> {quality}
          </div>
          <div>
            <strong>Location Tier:</strong> {locationTier}
          </div>
          <div>
            <strong>Est. Duration:</strong> {duration}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xl font-bold text-slate-900">
            Bill of Quantities (Material Breakdown)
          </h3>
          <span className="text-sm font-semibold text-orange-600">
            Materials Subtotal: ₹{" "}
            {costBreakdown.materials.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3 pr-4 font-semibold">Item</th>
                <th className="py-3 pr-4 font-semibold">Quantity</th>
                <th className="py-3 pr-4 font-semibold">Unit Rate</th>
                <th className="py-3 text-right font-semibold">Est. Cost</th>
              </tr>
            </thead>
            <tbody>
              {boqItems.map((item) => (
                <tr
                  key={item.key}
                  className="border-b border-slate-100 last:border-none"
                >
                  <td className="py-3 pr-4 font-medium text-slate-900">
                    {item.label}
                  </td>
                  <td className="py-3 pr-4 text-slate-700">
                    {item.quantity !== null
                      ? `${item.quantity.toLocaleString("en-IN")} ${item.unit}`
                      : item.unit}
                  </td>
                  <td className="py-3 pr-4 text-slate-700">
                    {item.unitRate !== null
                      ? `₹ ${item.unitRate.toLocaleString("en-IN")} / ${item.unit}`
                      : "—"}
                  </td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    ₹ {item.cost.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow">
        <h3 className="mb-4 text-xl font-bold text-slate-900">
          Side-by-Side Quality Tier Comparison
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {tierComparison.map((tier) => {
            const isSelected = !isCustomRate && tier.quality === quality;
            return (
              <div
                key={tier.quality}
                className={`rounded-2xl border p-5 transition ${
                  isSelected
                    ? "border-orange-500 bg-orange-50/60 shadow-sm"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-slate-900">
                    {tier.quality}
                  </span>
                  {isSelected && (
                    <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-xs font-semibold text-white">
                      Selected
                    </span>
                  )}
                </div>
                <div className="mt-2 text-2xl font-extrabold text-slate-900">
                  ₹ {tier.totalCost.toLocaleString("en-IN")}
                </div>
                <div className="mt-1 text-sm text-slate-600">
                  ₹ {tier.effectiveRatePerSqft.toLocaleString("en-IN")} / sq.ft
                  · {tier.duration}
                </div>
                <div className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-600">
                  Cement: {tier.cementBags.toLocaleString("en-IN")} Bags · Steel:{" "}
                  {tier.steelKg.toLocaleString("en-IN")} Kg
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CostPieChart costBreakdown={costBreakdown} chartRef={pieChartRef} />
        <MaterialBarChart boqItems={boqItems} chartRef={barChartRef} />
      </div>

      <p className="text-center text-xs text-slate-500">
        Disclaimer: Estimates use indicative baseline market rates and standard
        thumb-rules for preliminary planning only; request a site survey for a
        binding contractor BOQ.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        {onSave && (
          <button
            type="button"
            onClick={onSave}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-7 py-4 font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white"
          >
            <Bookmark size={18} />
            Save Estimate
          </button>
        )}

        <DownloadPDF
          result={result}
          pieChartRef={pieChartRef}
          barChartRef={barChartRef}
        />
      </div>
    </div>
  );
}

export default ResultCard;
