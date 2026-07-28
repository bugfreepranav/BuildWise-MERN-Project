import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

function CostPieChart({ totalCost }) {
  const data = {
    labels: [
      "Materials",
      "Labour",
      "Finishing",
      "Miscellaneous",
    ],
    datasets: [
      {
        data: [
          totalCost * 0.55,
          totalCost * 0.25,
          totalCost * 0.15,
          totalCost * 0.05,
        ],
        backgroundColor: [
          "#f59e0b",
          "#3b82f6",
          "#10b981",
          "#ef4444",
        ],
      },
    ],
  };

  return (
    <div className="mt-10 rounded-2xl bg-white p-6 shadow-lg">
      <h3 className="mb-6 text-2xl font-bold">
        Cost Distribution
      </h3>

      <div className="mx-auto max-w-sm">
        <Pie data={data} />
      </div>
    </div>
  );
}

export default CostPieChart;