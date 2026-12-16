import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import type { MaterialQuantities } from "../../utils/estimator";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface MaterialBarChartProps {
  materials: MaterialQuantities;
}

function MaterialBarChart({ materials }: MaterialBarChartProps) {
  const data = {
    labels: [
      "Cement (Bags)",
      "Steel (Kg)",
      "Bricks (Units)",
      "Sand (cu.ft)",
      "Aggregate (cu.ft)",
    ],
    datasets: [
      {
        label: "Estimated Quantity",
        data: [
          materials.cement,
          materials.steel,
          materials.bricks,
          materials.sand,
          materials.aggregate,
        ],
        backgroundColor: [
          "#f59e0b",
          "#3b82f6",
          "#10b981",
          "#ef4444",
          "#8b5cf6",
        ],
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  return (
    <div className="mt-10 rounded-2xl bg-white p-6 shadow-lg">
      <h3 className="mb-6 text-2xl font-bold">Material Quantity</h3>
      <Bar data={data} options={options} />
    </div>
  );
}

export default MaterialBarChart;
