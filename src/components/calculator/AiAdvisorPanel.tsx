import { useState } from "react";
import { Sparkles, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { toast } from "react-toastify";
import {
  analyzeEstimateBudget,
  parseProjectBrief,
  type ParsedProjectBrief,
} from "../../../shared/advisor.js";
import {
  calculateEstimate,
  type EstimateInput,
  type EstimateResult,
} from "../../../shared/estimator.js";
import { advisorRequestSchema } from "../../../shared/schemas.js";
import { ApiError } from "../../services/api";
import {
  advisorApi,
  type AdvisorAnalyzeResponse,
} from "../../services/buildwiseApi";

interface AiAdvisorPanelProps {
  currentInput?: EstimateInput;
  onApplyEstimate: (result: EstimateResult, sourceLabel?: string) => void;
}

const SAMPLE_BRIEFS = [
  "1800 sq ft G+1 duplex villa in Ranchi within 65 lakh",
  "2500 sqft 3 floor commercial office in Delhi premium",
  "1200 sqft basic residential home in town 30 lakh",
] as const;

function runLocalAdvisor(params: {
  brief?: string;
  input?: EstimateInput;
  targetBudgetInr?: number;
}): AdvisorAnalyzeResponse {
  const parsedBrief: ParsedProjectBrief | null = params.brief
    ? parseProjectBrief(params.brief)
    : null;
  const resolvedInput = params.input ?? parsedBrief!.input;
  const resolvedTarget =
    params.targetBudgetInr ?? parsedBrief?.targetBudgetInr;
  const estimate = calculateEstimate(resolvedInput);
  const advisory = analyzeEstimateBudget(
    resolvedInput,
    resolvedTarget,
    estimate
  );
  return {
    mode: "deterministic",
    parsedBrief,
    estimate,
    advisory,
    narrative: null,
  };
}

function AiAdvisorPanel({
  currentInput,
  onApplyEstimate,
}: AiAdvisorPanelProps) {
  const [brief, setBrief] = useState("");
  const [targetBudgetRaw, setTargetBudgetRaw] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AdvisorAnalyzeResponse | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedBrief = brief.trim();
    const parsedTarget =
      targetBudgetRaw.trim() !== "" ? Number(targetBudgetRaw) : undefined;

    if (!trimmedBrief && !currentInput) {
      setErrorMsg(
        "Enter a project description below or calculate an estimate first."
      );
      return;
    }

    const payload = {
      ...(trimmedBrief ? { brief: trimmedBrief } : { input: currentInput }),
      ...(parsedTarget !== undefined ? { targetBudgetInr: parsedTarget } : {}),
    };

    const validated = advisorRequestSchema.safeParse(payload);
    if (!validated.success) {
      setErrorMsg(
        validated.error.issues[0]?.message ?? "Please check your advisor inputs."
      );
      return;
    }

    setIsLoading(true);
    try {
      let response: AdvisorAnalyzeResponse;
      try {
        response = await advisorApi.analyze(validated.data);
      } catch (err) {
        if (err instanceof ApiError && err.isUnavailable) {
          response = runLocalAdvisor(validated.data);
        } else {
          throw err;
        }
      }

      setAnalysis(response);
      if (trimmedBrief) {
        onApplyEstimate(response.estimate, "AI Scope Brief");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : "Unable to run scope advisor."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyRecommendation = (
    suggestedInput: EstimateInput,
    title: string
  ) => {
    const nextEst = calculateEstimate(suggestedInput);
    const nextTarget =
      analysis?.advisory.targetBudgetInr ??
      (targetBudgetRaw.trim() ? Number(targetBudgetRaw) : undefined);

    const nextAdvisory = analyzeEstimateBudget(
      suggestedInput,
      nextTarget,
      nextEst
    );
    setAnalysis({
      mode: "deterministic",
      parsedBrief: analysis?.parsedBrief ?? null,
      estimate: nextEst,
      advisory: nextAdvisory,
      narrative: null,
    });
    onApplyEstimate(nextEst, title);
    toast.success(`Applied "${title}"`);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white shadow-xl md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold">
              AI Scope &amp; Budget Advisor
            </h2>
            <p className="text-xs text-slate-400">
              Natural-language project parser &amp; BOQ-grounded cost
              optimization
            </p>
          </div>
        </div>

        <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-orange-400">
          {analysis?.mode === "ai+deterministic"
            ? "AI Narrative + Deterministic BOQ"
            : "Deterministic BOQ Engine"}
        </span>
      </div>

      <form onSubmit={handleAnalyze} noValidate className="mt-5 space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="md:col-span-3">
            <label
              htmlFor="advisor-brief"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              Describe Your Project (Area, Floors, City, Budget)
            </label>
            <input
              id="advisor-brief"
              type="text"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="e.g. 1800 sq ft G+1 duplex villa in Ranchi within 65 lakh"
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="advisor-budget"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              Target Budget (₹, Optional)
            </label>
            <input
              id="advisor-budget"
              type="number"
              min="100000"
              step="50000"
              value={targetBudgetRaw}
              onChange={(e) => setTargetBudgetRaw(e.target.value)}
              placeholder="e.g. 6500000"
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {SAMPLE_BRIEFS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setBrief(sample)}
                className="cursor-pointer rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs text-slate-300 transition hover:border-orange-500 hover:text-white"
              >
                {sample}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="cursor-pointer rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            {isLoading ? "Analyzing..." : "Analyze & Optimize"}
          </button>
        </div>

        {errorMsg && (
          <p role="alert" className="text-sm text-red-400">
            {errorMsg}
          </p>
        )}
      </form>

      {analysis && (
        <div className="mt-6 space-y-5 border-t border-slate-800 pt-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <p className="max-w-3xl text-sm leading-6 text-slate-200">
              {analysis.advisory.summary}
            </p>

            {analysis.advisory.budgetStatus !== "none" &&
              analysis.advisory.targetBudgetInr !== undefined && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    analysis.advisory.budgetStatus === "within"
                      ? "bg-green-500/20 text-green-300"
                      : analysis.advisory.budgetStatus === "tight"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-red-500/20 text-red-300"
                  }`}
                >
                  {analysis.advisory.budgetStatus === "within" ? (
                    <>
                      <CheckCircle2 size={14} />
                      Within Budget (₹{" "}
                      {Math.abs(
                        analysis.advisory.deltaFromBudgetInr ?? 0
                      ).toLocaleString("en-IN")}{" "}
                      buffer)
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={14} />
                      Over Target by ₹{" "}
                      {(
                        analysis.advisory.deltaFromBudgetInr ?? 0
                      ).toLocaleString("en-IN")}
                    </>
                  )}
                </span>
              )}
          </div>

          {analysis.narrative && (
            <div className="rounded-2xl border border-orange-500/30 bg-slate-800/80 p-4 text-sm text-slate-100 whitespace-pre-line">
              {analysis.narrative}
            </div>
          )}

          {analysis.parsedBrief && (
            <div className="grid gap-3 rounded-2xl bg-slate-800/60 p-4 text-xs md:grid-cols-2">
              <div>
                <div className="mb-1.5 font-semibold uppercase tracking-wide text-slate-400">
                  Extracted From Brief
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.parsedBrief.extractedFields.map((field) => (
                    <span
                      key={field}
                      className="rounded-lg bg-slate-700 px-2.5 py-1 text-slate-100"
                    >
                      {field}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-semibold uppercase tracking-wide text-slate-400">
                  Assumptions Applied
                </div>
                {analysis.parsedBrief.assumptions.length === 0 ? (
                  <p className="text-slate-300">
                    All core inputs extracted explicitly from your brief.
                  </p>
                ) : (
                  <ul className="list-inside list-disc space-y-1 text-slate-300">
                    {analysis.parsedBrief.assumptions.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Top Structural Material Cost Drivers
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {analysis.advisory.topDrivers.map((d) => (
                <span
                  key={d}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-slate-200"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>

          {analysis.advisory.recommendations.length > 0 && (
            <div>
              <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Verified Optimization Scenarios
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {analysis.advisory.recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-700 bg-slate-800/80 p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-white">
                          {rec.title}
                        </h3>
                        <span
                          className={`shrink-0 text-xs font-bold ${
                            rec.deltaInr <= 0
                              ? "text-green-400"
                              : "text-amber-300"
                          }`}
                        >
                          {rec.deltaInr <= 0
                            ? `-₹ ${Math.abs(rec.deltaInr).toLocaleString(
                                "en-IN"
                              )}`
                            : `+₹ ${rec.deltaInr.toLocaleString("en-IN")}`}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-5 text-slate-300">
                        {rec.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-700 pt-3 text-xs">
                      <span className="font-semibold text-slate-200">
                        New Total: ₹{" "}
                        {rec.estimatedTotal.toLocaleString("en-IN")}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleApplyRecommendation(
                            rec.suggestedInput,
                            rec.title
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1 font-semibold text-orange-400 hover:text-orange-300"
                      >
                        Apply Scenario
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] leading-4 text-slate-400">
            {analysis.advisory.limitations.join(" ")}
          </p>
        </div>
      )}
    </section>
  );
}

export default AiAdvisorPanel;
