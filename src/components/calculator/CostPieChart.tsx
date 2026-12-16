import type { RefObject } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js";
import { Pie } from "react-chartjs-2";
import type { CostBreakdown } from "../../utils/estimator";

ChartJS.register(ArcElement, Tooltip, Legend);

interface CostPieChartProps {
  costBreakdown: CostBreakdown;
  chartRef?: RefObject<ChartJS<"pie"> | undefined>;
}

function CostPieChart({ costBreakdown, chartRef }: CostPieChartProps) {
  const labels = ["Materials", "Labour", "Finishing", "MEP & Misc"];
  const values = [
    costBreakdown.materials,
    costBreakdown.labour,
    costBreakdown.finishing,
    costBreakdown.mepAndMisc,
  ];
  const colors = ["#f97316", "#3b82f6", "#10b981", "#8b5cf6"];

  if (costBreakdown.contingency > 0) {
    labels.push("Contingency (5%)");
    values.push(costBreakdown.contingency);
    colors.push("#ef4444");
  }

  const total = values.reduce((sum, v) => sum + v, 0);

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors,
      },
    ],
  };

  const options: ChartOptions<"pie"> = {
    animation: { duration: 350 },
    plugins: {
      legend: {
        position: "bottom",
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
    <div className="rounded-2xl bg-white p-6 shadow-lg">
      <h3 className="mb-6 text-xl font-bold text-slate-900">
        Cost Distribution
      </h3>
      <div className="mx-auto max-w-sm">
        <Pie ref={chartRef} data={data} options={options} />
      </div>
    </div>
  );
}

export default CostPieChart;
