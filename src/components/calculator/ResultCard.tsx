import { useRef, useState } from "react";
import type { Chart as ChartJS } from "chart.js";
import { Bookmark, Link2 } from "lucide-react";
import { toast } from "react-toastify";
import type { ProjectRecord } from "../../services/buildwiseApi";
import type { EstimateResult } from "../../utils/estimator";
import { buildShareProposalPath } from "../../utils/share";
import CostPieChart from "./CostPieChart";
import DownloadPDF from "./DownloadPDF";
import MaterialBarChart from "./MaterialBarChart";
import Select from "../common/Select";
import Counter from "../reactbits/Counter";
import SpotlightCard from "../reactbits/SpotlightCard";

export interface SaveEstimateOptions {
  label?: string;
  projectId?: string;
}

interface ResultCardProps {
  result: EstimateResult;
  projects?: ProjectRecord[];
  isCloudSignedIn?: boolean;
  isSaving?: boolean;
  showShareButton?: boolean;
  onSave?: (options?: SaveEstimateOptions) => Promise<void> | void;
}

function ResultCard({
  result,
  projects = [],
  isCloudSignedIn = false,
  isSaving = false,
  showShareButton = true,
  onSave,
}: ResultCardProps) {
  const pieChartRef = useRef<ChartJS<"pie"> | undefined>(undefined);
  const barChartRef = useRef<ChartJS<"bar"> | undefined>(undefined);
  const [label, setLabel] = useState("");
  const [projectId, setProjectId] = useState("");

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

  const handleSaveClick = async () => {
    if (!onSave) return;
    try {
      await onSave({
        label: label.trim() || undefined,
        projectId: projectId || undefined,
      });
      setLabel("");
    } catch {
      // Caller mutation onError handles user-facing error toast.
    }
  };

  const handleCopyShareLink = async () => {
    const sharePath = buildShareProposalPath(result, label.trim() || undefined);
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${sharePath}`
        : sharePath;
    try {
      await navigator.clipboard.writeText(fullUrl);
      toast.success("Read-only proposal link copied.");
    } catch {
      toast.info(`Share link: ${sharePath}`);
    }
  };

  return (
    <div
      role="region"
      aria-label="Estimate summary and Bill of Quantities"
      className="min-w-0 space-y-5 rounded-2xl border border-bw-border bg-bw-soft p-4 sm:space-y-6 sm:p-6 md:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-bw-border pb-6 md:flex-row md:items-end">
        <div className="min-w-0">
          <span className="font-mono text-xs uppercase tracking-widest text-bw-muted">
            Estimated Project Cost
          </span>
          <div className="mt-2 break-words font-mono text-2xl font-semibold tabular-nums text-bw-success sm:whitespace-nowrap sm:text-4xl md:text-5xl">
            <Counter value={totalCost} locale="en-IN" prefix="₹ " />
          </div>
          {contingencyCost > 0 && (
            <p className="mt-2 font-mono text-xs tabular-nums text-bw-muted">
              Base: ₹ {baseCost.toLocaleString("en-IN")} + 5% Contingency: ₹{" "}
              {contingencyCost.toLocaleString("en-IN")}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-bw-border bg-bw-surface px-5 py-3">
          <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-bw-muted">
            {isCustomRate ? "Custom Rate" : "Indicative Rate"}
          </div>
          <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-bw-ink">
            ₹ {effectiveRatePerSqft.toLocaleString("en-IN")} / sq.ft
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-bw-border bg-bw-surface p-4 sm:p-6">
        <h3 className="mb-4 text-lg font-semibold text-bw-ink">
          Project Parameters
        </h3>
        <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <span className="text-bw-muted">Footprint Area:</span>{" "}
            <strong className="font-mono tabular-nums text-bw-ink">
              {area.toLocaleString("en-IN")} sq.ft
            </strong>
          </div>
          <div>
            <span className="text-bw-muted">Total Built-up:</span>{" "}
            <strong className="font-mono tabular-nums text-bw-ink">
              {totalArea.toLocaleString("en-IN")} sq.ft
            </strong>
          </div>
          <div>
            <span className="text-bw-muted">Floors:</span>{" "}
            <strong className="font-mono tabular-nums text-bw-ink">
              {floors}
            </strong>
          </div>
          <div>
            <span className="text-bw-muted">Type:</span>{" "}
            <strong className="text-bw-ink">{type}</strong>
          </div>
          <div>
            <span className="text-bw-muted">Quality Tier:</span>{" "}
            <strong className="text-bw-ink">{quality}</strong>
          </div>
          <div>
            <span className="text-bw-muted">Location Tier:</span>{" "}
            <strong className="text-bw-ink">{locationTier}</strong>
          </div>
          <div>
            <span className="text-bw-muted">Est. Duration:</span>{" "}
            <strong className="font-mono text-bw-ink">{duration}</strong>
          </div>
        </div>
      </div>

      <div className="min-w-0 rounded-2xl border border-bw-border bg-bw-surface p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-bw-ink">
            Bill of Quantities (Material Breakdown)
          </h3>
          <span className="font-mono text-xs font-semibold tabular-nums text-bw-accent">
            Materials Subtotal: ₹{" "}
            {costBreakdown.materials.toLocaleString("en-IN")}
          </span>
        </div>

        <div className="min-w-0 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <caption className="sr-only">
              Bill of quantities material breakdown
            </caption>
            <thead>
              <tr className="border-b border-bw-border font-mono text-[11px] uppercase tracking-wider text-bw-muted sm:text-xs">
                <th
                  scope="col"
                  className="py-2.5 pr-3 font-medium sm:py-3 sm:pr-4"
                >
                  Item
                </th>
                <th
                  scope="col"
                  className="py-2.5 pr-3 font-medium whitespace-nowrap sm:py-3 sm:pr-4"
                >
                  Quantity
                </th>
                <th
                  scope="col"
                  className="py-2.5 pr-3 font-medium whitespace-nowrap sm:py-3 sm:pr-4"
                >
                  Unit Rate
                </th>
                <th
                  scope="col"
                  className="py-2.5 text-right font-medium whitespace-nowrap sm:py-3"
                >
                  Est. Cost
                </th>
              </tr>
            </thead>
            <tbody>
              {boqItems.map((item) => (
                <tr
                  key={item.key}
                  className="border-b border-bw-border-subtle last:border-none"
                >
                  <td className="py-2.5 pr-3 font-medium text-bw-ink sm:py-3 sm:pr-4">
                    {item.label}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-xs tabular-nums whitespace-nowrap text-bw-body sm:py-3 sm:pr-4">
                    {item.quantity !== null
                      ? `${item.quantity.toLocaleString("en-IN")} ${item.unit}`
                      : item.unit}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-xs tabular-nums whitespace-nowrap text-bw-body sm:py-3 sm:pr-4">
                    {item.unitRate !== null
                      ? `₹ ${item.unitRate.toLocaleString("en-IN")} / ${item.unit}`
                      : "—"}
                  </td>
                  <td className="py-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap text-bw-ink sm:py-3">
                    ₹ {item.cost.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="min-w-0 rounded-2xl border border-bw-border bg-bw-surface p-4 sm:p-6">
        <h3 className="mb-4 text-lg font-semibold text-bw-ink">
          Side-by-Side Quality Tier Comparison
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {tierComparison.map((tier) => {
            const isSelected = !isCustomRate && tier.quality === quality;
            return (
              <SpotlightCard
                key={tier.quality}
                spotlightColor={
                  isSelected
                    ? "rgba(232, 165, 90, 0.2)"
                    : "rgba(204, 91, 43, 0.14)"
                }
                className={`min-w-0 rounded-xl border p-4 transition sm:p-5 ${
                  isSelected
                    ? "border-[#2e2c29] bg-[#181715] text-[#faf9f5] dark:border-[#cc5b2b] dark:bg-[#24221f]"
                    : "border-bw-border bg-bw-canvas text-bw-ink"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-medium">
                    {tier.quality}
                  </span>
                  {isSelected && (
                    <span className="rounded-full bg-[#cc5b2b] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-white">
                      Selected
                    </span>
                  )}
                </div>
                <div className="mt-2 font-mono text-lg font-semibold tabular-nums sm:whitespace-nowrap sm:text-2xl">
                  ₹ {tier.totalCost.toLocaleString("en-IN")}
                </div>
                <div
                  className={`mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-xs tabular-nums ${
                    isSelected ? "text-[#a09d96]" : "text-bw-muted"
                  }`}
                >
                  <span className="whitespace-nowrap">
                    ₹ {tier.effectiveRatePerSqft.toLocaleString("en-IN")} / sq.ft
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">{tier.duration}</span>
                </div>
                <div
                  className={`mt-3 border-t pt-3 font-mono text-[11px] tabular-nums ${
                    isSelected
                      ? "border-[#2e2c29] text-[#cbccc4] dark:border-[#383530]"
                      : "border-bw-border text-bw-muted"
                  }`}
                >
                  Cement {tier.cementBags.toLocaleString("en-IN")} Bags · Steel{" "}
                  {tier.steelKg.toLocaleString("en-IN")} Kg
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <CostPieChart costBreakdown={costBreakdown} chartRef={pieChartRef} />
        <MaterialBarChart boqItems={boqItems} chartRef={barChartRef} />
      </div>

      {onSave && isCloudSignedIn && (
        <div className="rounded-2xl border border-bw-border bg-bw-surface p-5">
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <label
                htmlFor="save-est-label"
                className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-bw-muted"
              >
                Estimate Label (Optional)
              </label>
              <input
                id="save-est-label"
                type="text"
                placeholder="e.g. Phase 1 Structural Quote"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full rounded-lg border border-bw-input-border bg-bw-input px-3.5 py-2.5 text-sm text-bw-ink focus:border-[#cc5b2b] focus:bg-bw-input-focus focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="save-est-project"
                className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-bw-muted"
              >
                Assign to Project (Optional)
              </label>
              <Select
                id="save-est-project"
                value={projectId}
                onChange={setProjectId}
                options={[
                  { value: "", label: "Standalone Estimate" },
                  ...projects.map((p) => ({
                    value: p._id,
                    label: p.name,
                  })),
                ]}
              />
            </div>
          </div>
        </div>
      )}

      <p className="text-center text-xs text-bw-muted">
        Disclaimer: Estimates use indicative baseline market rates and standard
        thumb-rules for preliminary planning only; request a site survey for a
        binding contractor BOQ.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
        {onSave && (
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveClick}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-bw-ink bg-bw-surface px-6 py-3.5 text-sm font-medium text-bw-ink transition hover:bg-bw-ink hover:text-bw-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40 disabled:opacity-60 sm:w-auto"
          >
            <Bookmark size={16} aria-hidden="true" />
            {isSaving
              ? "Saving..."
              : isCloudSignedIn
                ? "Save Estimate to Cloud"
                : "Save Estimate"}
          </button>
        )}

        {showShareButton && (
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-bw-border bg-bw-surface px-6 py-3.5 text-sm font-medium text-bw-ink transition hover:bg-bw-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40 sm:w-auto"
          >
            <Link2 size={16} aria-hidden="true" />
            Copy Share Link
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
