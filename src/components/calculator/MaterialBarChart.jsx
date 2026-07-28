import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

function MaterialBarChart({ materials }) {
  const data = {
    labels: [
      "Cement",
      "Steel",
      "Bricks",
      "Sand",
      "Aggregate",
    ],
    datasets: [
      {
        label: "Material Quantity",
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

  return (
    <div className="mt-10 rounded-2xl bg-white p-6 shadow-lg">
      <h3 className="mb-6 text-2xl font-bold">
        Material Quantity
      </h3>

      <Bar data={data} />
    </div>
  );
}

export default MaterialBarChart;