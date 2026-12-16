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
import { useTheme } from "../../context/ThemeContext";
import type { BoqItem } from "../../utils/estimator";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface MaterialBarChartProps {
  boqItems: BoqItem[];
  chartRef?: RefObject<ChartJS<"bar"> | undefined>;
}

function MaterialBarChart({ boqItems, chartRef }: MaterialBarChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const tickColor = isDark ? "#9e9a92" : "#6c6a64";
  const gridColor = isDark
    ? "rgba(250, 249, 245, 0.08)"
    : "rgba(20, 20, 19, 0.07)";

  const data = {
    labels: boqItems.map((item) =>
      item.key === "otherMaterials" ? "Plumbing/Elec" : item.label
    ),
    datasets: [
      {
        label: "Estimated Cost (₹)",
        data: boqItems.map((item) => item.cost),
        backgroundColor: [
          "#cc5b2b",
          isDark ? "#6b665d" : "#252523",
          "#2f6f4e",
          "#c98a2c",
          "#3b6e8c",
          "#8e8b82",
        ],
        borderRadius: 6,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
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
      x: {
        ticks: { color: tickColor },
        grid: { display: false },
      },
      y: {
        grid: { color: gridColor },
        ticks: {
          color: tickColor,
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
    <div className="min-w-0 overflow-hidden rounded-2xl border border-bw-border bg-bw-surface p-4 sm:p-6">
      <h3 className="mb-5 text-lg font-semibold text-bw-ink">
        Material Cost Breakdown (₹)
      </h3>
      <div className="relative h-60 w-full sm:h-64">
        <Bar ref={chartRef} data={data} options={options} />
      </div>
    </div>
  );
}

export default MaterialBarChart;
