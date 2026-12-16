import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "../../assets/images/hero.webp";
import {
  COMPANY,
  CONSTRUCTION_TYPES,
  FLOOR_OPTIONS,
  QUALITY_TYPES,
  type ConstructionType,
  type FloorCount,
  type QualityType,
} from "../../utils/constants";
import { calculateEstimate } from "../../utils/estimator";
import { buildCalculatorUrl } from "../../utils/history";

function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [quickArea, setQuickArea] = useState(1500);
  const [quickType, setQuickType] = useState<ConstructionType>("Residential");
  const [quickQuality, setQuickQuality] = useState<QualityType>("Standard");
  const [quickFloors, setQuickFloors] = useState<FloorCount>(2);

  const preview = useMemo(
    () =>
      calculateEstimate({
        area: quickArea > 0 ? quickArea : 1000,
        type: quickType,
        quality: quickQuality,
        locationTier: "Tier 2 (City)",
        floors: quickFloors,
        includeContingency: false,
      }),
    [quickArea, quickType, quickQuality, quickFloors]
  );

  const prefilledUrl = buildCalculatorUrl({
    area: quickArea > 0 ? quickArea : 1000,
    type: quickType,
    quality: quickQuality,
    locationTier: "Tier 2 (City)",
    floors: quickFloors,
  });

  return (
    <section className="bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:py-20">
        {/* Left Copy */}
        <motion.div
          className="lg:col-span-6"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-orange-400">
            {COMPANY.name} · Construction Planning
          </p>

          <h1 className="mb-6 text-4xl font-extrabold leading-tight md:text-6xl">
            Plan Smarter.
            <span className="block text-orange-500">
              Estimate With Confidence.
            </span>
          </h1>

          <p className="mb-8 max-w-xl text-lg leading-relaxed text-slate-300">
            Get itemized Bill of Quantities, material requirements, tier
            comparisons, and downloadable PDF proposals in seconds.
          </p>

          <div className="mb-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-orange-400" />
              Itemized BOQ
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-orange-400" />
              3-Tier Comparison
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-orange-400" />
              Proposal PDF
            </span>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/calculator"
              className="flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-4 font-semibold text-white transition hover:bg-orange-600"
            >
              Open Full Calculator
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/projects"
              className="rounded-xl border border-slate-600 px-7 py-4 font-semibold text-white transition hover:border-slate-400 hover:bg-slate-900"
            >
              View Projects
            </Link>
          </div>
        </motion.div>

        {/* Right Interactive Preview Card */}
        <motion.div
          className="lg:col-span-6"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="relative h-48 overflow-hidden sm:h-56">
              <img
                src={heroImage}
                alt="BuildWise residential construction architecture"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                    Instant Quick Preview
                  </span>
                  <div className="text-3xl font-extrabold text-white">
                    ₹ {preview.totalCost.toLocaleString("en-IN")}
                  </div>
                </div>
                <span className="rounded-lg bg-slate-950/80 px-3 py-1.5 text-xs font-medium text-slate-200">
                  {preview.duration}
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="hero-area"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                  >
                    Floor Area (sq.ft)
                  </label>
                  <input
                    id="hero-area"
                    type="number"
                    min={100}
                    max={100000}
                    value={quickArea}
                    onChange={(e) => setQuickArea(Number(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-type"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                  >
                    Construction Type
                  </label>
                  <select
                    id="hero-type"
                    value={quickType}
                    onChange={(e) =>
                      setQuickType(e.target.value as ConstructionType)
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    {CONSTRUCTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="hero-quality"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                  >
                    Quality Tier
                  </label>
                  <select
                    id="hero-quality"
                    value={quickQuality}
                    onChange={(e) =>
                      setQuickQuality(e.target.value as QualityType)
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    {QUALITY_TYPES.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="hero-floors"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                  >
                    Floors
                  </label>
                  <select
                    id="hero-floors"
                    value={quickFloors}
                    onChange={(e) =>
                      setQuickFloors(Number(e.target.value) as FloorCount)
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    {FLOOR_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f} {f === 1 ? "Floor" : "Floors"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4 text-xs text-slate-400">
                <span>
                  Cement: {preview.materials.cement.toLocaleString("en-IN")} Bags ·
                  Steel: {preview.materials.steel.toLocaleString("en-IN")} Kg
                </span>

                <Link
                  to={prefilledUrl}
                  className="inline-flex items-center gap-1.5 font-semibold text-orange-400 transition hover:text-orange-300"
                >
                  Full BOQ &amp; PDF
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Hero;
