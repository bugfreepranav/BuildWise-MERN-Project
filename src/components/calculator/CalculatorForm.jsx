import { useState } from "react";
import ResultCard from "./ResultCard";

import {
  COST_PER_SQFT,
  FLOOR_MULTIPLIER,
  CONSTRUCTION_TYPES,
  QUALITY_TYPES,
} from "../../utils/constants";

function CalculatorForm() {
  const [area, setArea] = useState("");
  const [quality, setQuality] = useState("Standard");
  const [type, setType] = useState("Residential");
  const [floors, setFloors] = useState(1);

  const [result, setResult] = useState(null);

  const calculateCost = () => {
    if (!area || Number(area) <= 0) {
      alert("Please enter a valid area.");
      return;
    }

    const totalArea = Number(area) * Number(floors);

    const totalCost =
      Number(area) *
      COST_PER_SQFT[quality] *
      FLOOR_MULTIPLIER[floors];

    // Material Estimation
    const materials = {
      cement: Math.ceil(totalArea * 0.4), // Bags
      steel: Math.ceil(totalArea * 4), // Kg
      bricks: Math.ceil(totalArea * 8), // Bricks
      sand: Math.ceil(totalArea * 1.8), // cu.ft
      aggregate: Math.ceil(totalArea * 1.5), // cu.ft
    };

    // Estimated Construction Duration
    let duration = "";

    if (totalArea < 1000) {
      duration = "6 - 8 Months";
    } else if (totalArea < 2000) {
      duration = "8 - 12 Months";
    } else {
      duration = "12 - 18 Months";
    }

    setResult({
      totalCost,
      area,
      quality,
      type,
      floors,
      duration,
      materials,
    });
  };

  return (
    <div className="mx-auto max-w-5xl rounded-3xl bg-white p-10 shadow-xl">

      <h1 className="mb-10 text-center text-4xl font-bold text-slate-900">
        Construction Cost Calculator
      </h1>

      <div className="grid gap-6 md:grid-cols-2">

        {/* Area */}

        <div>
          <label className="mb-2 block font-semibold">
            Area (sq.ft)
          </label>

          <input
            type="number"
            placeholder="Enter Area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-4 focus:border-amber-500 focus:outline-none"
          />
        </div>

        {/* Construction Type */}

        <div>
          <label className="mb-2 block font-semibold">
            Construction Type
          </label>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-4 focus:border-amber-500 focus:outline-none"
          >
            {CONSTRUCTION_TYPES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>

        {/* Quality */}

        <div>
          <label className="mb-2 block font-semibold">
            Material Quality
          </label>

          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="w-full rounded-xl border border-gray-300 p-4 focus:border-amber-500 focus:outline-none"
          >
            {QUALITY_TYPES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>

        {/* Floors */}

        <div>
          <label className="mb-2 block font-semibold">
            Number of Floors
          </label>

          <select
            value={floors}
            onChange={(e) => setFloors(Number(e.target.value))}
            className="w-full rounded-xl border border-gray-300 p-4 focus:border-amber-500 focus:outline-none"
          >
            <option value={1}>1 Floor</option>
            <option value={2}>2 Floors</option>
            <option value={3}>3 Floors</option>
          </select>
        </div>

      </div>

      <button
        onClick={calculateCost}
        className="mt-10 w-full rounded-xl bg-amber-500 p-4 text-lg font-bold text-white transition hover:bg-amber-600"
      >
        Calculate Cost
      </button>

      {result && <ResultCard result={result} />}
    </div>
  );
}

export default CalculatorForm;