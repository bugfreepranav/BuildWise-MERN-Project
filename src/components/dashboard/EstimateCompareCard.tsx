import { useMemo, useState } from "react";
import { ArrowLeftRight, Scale } from "lucide-react";
import Select from "../common/Select";
import {
  buildEstimateComparison,
  resolveCompareIds,
  type ComparableEstimate,
} from "../../utils/compare";

interface EstimateCompareCardProps {
  items: readonly ComparableEstimate[];
}

function formatOptionLabel(item: ComparableEstimate): string {
  const prefix = item.projectName ? `${item.projectName} — ` : "";
  return `${prefix}${item.label}`;
}

function EstimateCompareCard({ items }: EstimateCompareCardProps) {
  const [leftId, setLeftId] = useState(items[0]?.id ?? "");
  const [rightId, setRightId] = useState(items[1]?.id ?? "");

  const pair = useMemo(
    () => resolveCompareIds(items, leftId, rightId),
    [items, leftId, rightId]
  );

  if (!pair) return null;

  const { left, right } = pair;
  const comparison = buildEstimateComparison(left.result, right.result);
  const options = items.map((item) => ({
    value: item.id,
    label: formatOptionLabel(item),
  }));

  const handleSwap = () => {
    setLeftId(right.id);
    setRightId(left.id);
  };

  return (
    <section
      aria-labelledby="compare-estimates-heading"
      className="min-w-0 rounded-2xl border border-bw-border bg-bw-surface p-4 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="compare-estimates-heading"
            className="flex items-center gap-2 font-display text-2xl font-normal text-bw-ink"
          >
            <Scale size={18} aria-hidden="true" className="text-bw-accent" />
            Compare Two Estimates
          </h2>
          <p className="mt-1 text-xs text-bw-muted">
            Select any two saved estimates to inspect side-by-side costs, rates,
            and material quantities (difference shown as B − A).
          </p>
        </div>

        <button
          type="button"
          aria-label="Swap compared estimates"
          onClick={handleSwap}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-bw-border bg-bw-canvas px-3.5 py-2 text-xs font-medium text-bw-ink transition hover:bg-bw-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
        >
          <ArrowLeftRight size={14} aria-hidden="true" />
          Swap A / B
        </button>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <label
            htmlFor="compare-select-a"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-bw-muted"
          >
            Estimate A (Baseline)
          </label>
          <Select
            id="compare-select-a"
            value={left.id}
            onChange={(nextId) => {
              if (nextId === right.id) {
                setRightId(left.id);
              }
              setLeftId(nextId);
            }}
            options={options}
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="compare-select-b"
            className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-bw-muted"
          >
            Estimate B (Comparison)
          </label>
          <Select
            id="compare-select-b"
            value={right.id}
            onChange={(nextId) => {
              if (nextId === left.id) {
                setLeftId(right.id);
              }
              setRightId(nextId);
            }}
            options={options}
          />
        </div>
      </div>

      <div className="min-w-0 overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <caption className="sr-only">
            Side-by-side estimate comparison between {left.label} and{" "}
            {right.label}
          </caption>
          <thead>
            <tr className="border-b border-bw-border font-mono text-[11px] uppercase tracking-wider text-bw-muted sm:text-xs">
              <th
                scope="col"
                className="py-2.5 pr-3 font-medium whitespace-nowrap"
              >
                Metric
              </th>
              <th scope="col" className="py-2.5 pr-3 font-medium">
                A: {left.label}
              </th>
              <th scope="col" className="py-2.5 pr-3 font-medium">
                B: {right.label}
              </th>
              <th
                scope="col"
                className="py-2.5 text-right font-medium whitespace-nowrap"
              >
                Diff (B − A)
              </th>
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row) => {
              const deltaColor =
                row.deltaDirection === "higher"
                  ? "text-bw-danger"
                  : row.deltaDirection === "lower"
                    ? "text-bw-success"
                    : "text-bw-muted";

              return (
                <tr
                  key={row.key}
                  className="border-b border-bw-border-subtle last:border-none"
                >
                  <th
                    scope="row"
                    className="py-2.5 pr-3 font-medium text-bw-ink"
                  >
                    {row.label}
                  </th>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-bw-body">
                    {row.valueA}
                  </td>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-bw-body">
                    {row.valueB}
                  </td>
                  <td
                    className={`py-2.5 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${deltaColor}`}
                  >
                    {row.deltaText}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default EstimateCompareCard;
