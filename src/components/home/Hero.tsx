import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "../../assets/images/hero.webp";
import Select from "../common/Select";
import Counter from "../reactbits/Counter";
import ScrubField from "../reactbits/ScrubField";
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
    <section className="bw-grid-paper border-b border-bw-border bg-bw-canvas text-bw-ink">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:py-24">
        <motion.div
          className="lg:col-span-6"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-bw-border bg-bw-card px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-bw-body">
            {COMPANY.name} · Architectural Cost Ledger
          </span>

          <h1 className="mt-6 font-display text-5xl font-normal leading-[1.04] text-bw-ink md:text-6xl lg:text-[64px]">
            Plan Smarter.
            <span className="block italic text-bw-accent">
              Estimate With Confidence.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-bw-body">
            Prepare transparent Bills of Quantities, material tonnage, quality
            tier comparisons, and client-ready PDF proposals before breaking
            ground.
          </p>

          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-bw-muted">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-bw-accent" />
              ITEMIZED BOQ
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-bw-accent" />
              3-TIER COMPARISON
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-bw-accent" />
              AI SCOPE ADVISOR
            </span>
          </div>

          <div className="mt-9 flex flex-wrap gap-3.5">
            <Link
              to="/calculator"
              className="inline-flex items-center gap-2 rounded-lg bg-[#cc5b2b] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#b2491d]"
            >
              Open Full Calculator
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/projects"
              className="rounded-lg border border-bw-input-border bg-bw-surface px-6 py-3.5 text-sm font-medium text-bw-ink transition hover:bg-bw-card"
            >
              View Projects
            </Link>
          </div>
        </motion.div>

        {/* Elevated Obsidian Product Workbench (claude/retool chrome pattern) */}
        <motion.div
          className="lg:col-span-6"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div className="rounded-2xl border border-[#2e2c29] bg-[#181715] text-[#faf9f5] shadow-xl dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
            <div className="relative h-48 overflow-hidden rounded-t-2xl sm:h-52">
              <img
                src={heroImage}
                alt="BuildWise architectural residence elevation"
                className="h-full w-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181715] via-[#181715]/45 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#e8a55a]">
                    Live Quick Estimate
                  </span>
                  <div className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#faf9f5]">
                    <Counter
                      value={preview.totalCost}
                      locale="en-IN"
                      prefix="₹ "
                    />
                  </div>
                </div>
                <span className="rounded-full border border-[#2e2c29] bg-[#24221f]/90 px-3 py-1 font-mono text-xs text-[#cbccc4]">
                  {preview.duration}
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="hero-area"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a09d96]"
                  >
                    Floor Area (Drag or Type)
                  </label>
                  <ScrubField
                    id="hero-area"
                    value={quickArea}
                    onChange={setQuickArea}
                    min={100}
                    max={15000}
                    step={50}
                    suffix="sq.ft"
                    variant="dark"
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-type"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a09d96]"
                  >
                    Construction Type
                  </label>
                  <Select
                    id="hero-type"
                    variant="dark"
                    value={quickType}
                    onChange={(v) => setQuickType(v as ConstructionType)}
                    options={CONSTRUCTION_TYPES.map((t) => ({
                      value: t,
                      label: t,
                    }))}
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-quality"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a09d96]"
                  >
                    Quality Tier
                  </label>
                  <Select
                    id="hero-quality"
                    variant="dark"
                    value={quickQuality}
                    onChange={(v) => setQuickQuality(v as QualityType)}
                    options={QUALITY_TYPES.map((q) => ({
                      value: q,
                      label: q,
                    }))}
                  />
                </div>

                <div>
                  <label
                    htmlFor="hero-floors"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a09d96]"
                  >
                    Floors
                  </label>
                  <Select
                    id="hero-floors"
                    variant="dark"
                    value={String(quickFloors)}
                    onChange={(v) =>
                      setQuickFloors(Number(v) as FloorCount)
                    }
                    options={FLOOR_OPTIONS.map((f) => ({
                      value: String(f),
                      label: `${f} ${f === 1 ? "Floor" : "Floors"}`,
                    }))}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#2e2c29] pt-4 font-mono text-xs text-[#a09d96]">
                <span className="tabular-nums">
                  Cement {preview.materials.cement.toLocaleString("en-IN")} Bags ·
                  Steel {preview.materials.steel.toLocaleString("en-IN")} Kg
                </span>

                <Link
                  to={prefilledUrl}
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#e8a55a] transition hover:text-[#faf9f5]"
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
