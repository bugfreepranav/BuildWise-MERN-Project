import type { RefObject } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import type { BoqItem } from "../../utils/estimator";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface MaterialBarChartProps {
  boqItems: BoqItem[];
  chartRef?: RefObject<ChartJS<"bar"> | undefined>;
}

function MaterialBarChart({ boqItems, chartRef }: MaterialBarChartProps) {
  const data = {
    labels: boqItems.map((item) =>
      item.key === "otherMaterials" ? "Plumbing/Elec" : item.label
    ),
    datasets: [
      {
        label: "Estimated Cost (₹)",
        data: boqItems.map((item) => item.cost),
        backgroundColor: [
          "#f97316",
          "#3b82f6",
          "#10b981",
          "#eab308",
          "#8b5cf6",
          "#64748b",
        ],
        borderRadius: 8,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    animation: { duration: 350 },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const item = boqItems[ctx.dataIndex];
            const costStr = `₹ ${item.cost.toLocaleString("en-IN")}`;
            if (item.quantity !== null) {
              return ` ${costStr} (${item.quantity.toLocaleString("en-IN")} ${item.unit})`;
            }
            return ` ${costStr} (${item.unit})`;
          },
        },
      },
    },
    scales: {
      y: {
        ticks: {
          callback: (value) => {
            const num = Number(value);
            if (num >= 100_000) return `₹${(num / 100_000).toFixed(1)}L`;
            if (num >= 1_000) return `₹${Math.round(num / 1_000)}K`;
            return `₹${num}`;
          },
        },
      },
    },
  };

  return (
    <div className="rounded-2xl bg-white p-6 shadow-lg">
      <h3 className="mb-6 text-xl font-bold text-slate-900">
        Material Cost Breakdown (₹)
      </h3>
      <Bar ref={chartRef} data={data} options={options} />
    </div>
  );
}

export default MaterialBarChart;
