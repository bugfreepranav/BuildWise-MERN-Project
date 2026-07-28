import CostPieChart from "./CostPieChart";
import MaterialBarChart from "./MaterialBarChart";
import DownloadPDF from "./DownloadPDF";

function ResultCard({ result }) {
  const {
    totalCost,
    area,
    quality,
    type,
    floors,
    duration,
    materials,
  } = result;

  return (
    <div className="mt-10 rounded-3xl bg-slate-100 p-8 shadow-lg">

      {/* Estimated Cost */}

      <h2 className="mb-6 text-3xl font-bold text-slate-900">
        Estimated Cost
      </h2>

      <div className="mb-10 text-5xl font-bold text-green-600">
        ₹ {totalCost.toLocaleString("en-IN")}
      </div>

      {/* Project Details */}

      <div className="mb-10 rounded-2xl bg-white p-6 shadow">

        <h3 className="mb-5 text-2xl font-bold">
          Project Details
        </h3>

        <div className="grid gap-4 md:grid-cols-2">

          <div>
            <strong>Area:</strong> {area} sq.ft
          </div>

          <div>
            <strong>Construction Type:</strong> {type}
          </div>

          <div>
            <strong>Material Quality:</strong> {quality}
          </div>

          <div>
            <strong>Floors:</strong> {floors}
          </div>

          <div>
            <strong>Estimated Duration:</strong> {duration}
          </div>

        </div>

      </div>

      {/* Material Estimation */}

      <div className="rounded-2xl bg-white p-6 shadow">

        <h3 className="mb-5 text-2xl font-bold">
          Material Estimation
        </h3>

        <div className="grid gap-4 md:grid-cols-2">

          <div>
            🧱 Cement : <strong>{materials.cement}</strong> Bags
          </div>

          <div>
            🔩 Steel : <strong>{materials.steel}</strong> Kg
          </div>

          <div>
            🧱 Bricks : <strong>{materials.bricks}</strong>
          </div>

          <div>
            🏖 Sand : <strong>{materials.sand}</strong> cu.ft
          </div>

          <div>
            🪨 Aggregate : <strong>{materials.aggregate}</strong> cu.ft
          </div>

        </div>

      </div>

      {/* Cost Distribution Chart */}

      <CostPieChart totalCost={totalCost} />

      {/* Material Quantity Chart */}

      <MaterialBarChart materials={materials} />
      <DownloadPDF result={result} />

    </div>
  );
}

export default ResultCard;