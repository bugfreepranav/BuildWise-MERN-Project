import { useState } from "react";
import { ArrowRight, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import {
  buildCalculatorUrl,
  clearEstimateHistory,
  deleteEstimateFromHistory,
  loadEstimateHistory,
  type SavedEstimate,
} from "../utils/history";

function Dashboard() {
  const [saved, setSaved] = useState<SavedEstimate[]>(() =>
    loadEstimateHistory()
  );

  const avgCost =
    saved.length > 0
      ? Math.round(
          saved.reduce((sum, item) => sum + item.result.totalCost, 0) /
            saved.length
        )
      : 0;

  const totalBuiltUp = saved.reduce(
    (sum, item) => sum + item.result.totalArea,
    0
  );

  const handleDelete = (id: string) => {
    setSaved(deleteEstimateFromHistory(id));
  };

  const handleClear = () => {
    clearEstimateHistory();
    setSaved([]);
  };

  return (
    <div className="min-h-screen bg-slate-100 px-6 py-14">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Saved Estimates Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Stored locally in this browser. Cloud project sync and user
              accounts arrive in Phase 3–4.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {saved.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Clear All
              </button>
            )}
            <Link
              to="/calculator"
              className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              New Estimate
            </Link>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow">
            <div className="text-sm text-slate-500">Saved Estimates</div>
            <div className="mt-1 text-3xl font-bold text-slate-900">
              {saved.length}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow">
            <div className="text-sm text-slate-500">Average Cost</div>
            <div className="mt-1 text-3xl font-bold text-slate-900">
              ₹ {avgCost.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow">
            <div className="text-sm text-slate-500">Total Built-up Area</div>
            <div className="mt-1 text-3xl font-bold text-slate-900">
              {totalBuiltUp.toLocaleString("en-IN")} sq.ft
            </div>
          </div>
        </div>

        {saved.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow">
            <h2 className="text-2xl font-bold text-slate-900">
              No Saved Estimates Yet
            </h2>
            <p className="mx-auto mt-3 max-w-md text-slate-600">
              Calculate a project estimate and click Save Estimate to track and
              compare scenarios here.
            </p>
            <Link
              to="/calculator"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
            >
              Go to Calculator
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {saved.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {item.label}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Saved{" "}
                        {new Date(item.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${item.label}`}
                      onClick={() => handleDelete(item.id)}
                      className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-4 text-3xl font-extrabold text-green-600">
                    ₹ {item.result.totalCost.toLocaleString("en-IN")}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
                    <div>Built-up: {item.result.totalArea} sq.ft</div>
                    <div>Location: {item.result.locationTier}</div>
                    <div>Duration: {item.result.duration}</div>
                    <div>
                      Rate: ₹{" "}
                      {item.result.effectiveRatePerSqft.toLocaleString("en-IN")}
                      /sq.ft
                    </div>
                  </div>
                </div>

                <Link
                  to={buildCalculatorUrl({
                    area: item.result.area,
                    type: item.result.type,
                    quality: item.result.quality,
                    locationTier: item.result.locationTier,
                    floors: item.result.floors,
                    includeContingency: item.result.includeContingency,
                    customRatePerSqft: item.result.customRatePerSqft,
                  })}
                  className="mt-5 inline-flex items-center gap-2 font-semibold text-orange-600 hover:gap-3"
                >
                  Open in Calculator
                  <ArrowRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
