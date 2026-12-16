import type { RefObject } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js";
import { Pie } from "react-chartjs-2";
import { useTheme } from "../../context/ThemeContext";
import type { CostBreakdown } from "../../utils/estimator";

ChartJS.register(ArcElement, Tooltip, Legend);

interface CostPieChartProps {
  costBreakdown: CostBreakdown;
  chartRef?: RefObject<ChartJS<"pie"> | undefined>;
}

function CostPieChart({ costBreakdown, chartRef }: CostPieChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const labels = ["Materials", "Labour", "Finishing", "MEP & Misc"];
  const values = [
    costBreakdown.materials,
    costBreakdown.labour,
    costBreakdown.finishing,
    costBreakdown.mepAndMisc,
  ];
  const colors = [
    "#cc5b2b",
    isDark ? "#6b665d" : "#252523",
    "#2f6f4e",
    "#3b6e8c",
  ];

  if (costBreakdown.contingency > 0) {
    labels.push("Contingency (5%)");
    values.push(costBreakdown.contingency);
    colors.push("#c98a2c");
  }

  const total = values.reduce((sum, v) => sum + v, 0);

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors,
        borderColor: isDark ? "#1b1917" : "#ffffff",
        borderWidth: 2,
      },
    ],
  };

  const options: ChartOptions<"pie"> = {
    responsive: true,
    maintainAspectRatio: true,
    animation: { duration: 350 },
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: isDark ? "#cbccc4" : "#3d3d3a",
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const val = Number(ctx.raw) || 0;
            const pct = total > 0 ? ((val / total) * 100).toFixed(1) : "0.0";
            return ` ${ctx.label}: ₹ ${val.toLocaleString("en-IN")} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-bw-border bg-bw-surface p-4 sm:p-6">
      <h3 className="mb-5 text-lg font-semibold text-bw-ink">
        Cost Distribution
      </h3>
      <div className="relative mx-auto w-full max-w-[260px] sm:max-w-sm">
        <Pie ref={chartRef} data={data} options={options} />
      </div>
    </div>
  );
}

export default CostPieChart;
