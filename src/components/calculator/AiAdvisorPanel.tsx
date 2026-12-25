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
  const parsedBrief: ParsedProjectBrief | null =
    !params.input && params.brief ? parseProjectBrief(params.brief) : null;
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
    const rawParsedBudget = targetBudgetRaw.trim()
      ? Number(targetBudgetRaw)
      : undefined;
    const validTypedBudget =
      rawParsedBudget !== undefined &&
      Number.isFinite(rawParsedBudget) &&
      rawParsedBudget > 0
        ? rawParsedBudget
        : undefined;
    const nextTarget = analysis?.advisory.targetBudgetInr ?? validTypedBudget;
    const hadNarrative = Boolean(analysis?.narrative);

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
    toast.success(
      hadNarrative
        ? `Applied "${title}" (AI summary cleared for updated scope).`
        : `Applied "${title}"`
    );
  };

  return (
    <section
      aria-labelledby="advisor-heading"
      className="rounded-2xl border border-[#2e2c29] bg-[#181715] p-4 text-[#faf9f5] shadow-lg sm:p-6 md:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#2e2c29] bg-[#24221f] text-[#e8a55a]">
            <Sparkles size={18} aria-hidden="true" />
          </div>
          <div>
            <h2
              id="advisor-heading"
              className="font-display text-2xl font-normal text-[#faf9f5]"
            >
              AI Scope &amp; Budget Advisor
            </h2>
            <p className="text-xs text-[#a09d96]">
              Natural-language project parser &amp; BOQ-grounded cost
              optimization
            </p>
          </div>
        </div>

        <span
          aria-live="polite"
          className="rounded-full border border-[#2e2c29] bg-[#24221f] px-3 py-1 font-mono text-[11px] font-medium text-[#e8a55a]"
        >
          {analysis?.mode === "ai+deterministic"
            ? "AI Narrative + Deterministic BOQ"
            : "Deterministic BOQ Engine"}
        </span>
      </div>

      <form onSubmit={handleAnalyze} noValidate className="mt-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="min-w-0 md:col-span-3">
            <label
              htmlFor="advisor-brief"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a09d96]"
            >
              Describe Your Project (Area, Floors, City, Budget)
            </label>
            <input
              id="advisor-brief"
              type="text"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              aria-invalid={Boolean(errorMsg)}
              aria-describedby={errorMsg ? "advisor-error" : undefined}
              placeholder="e.g. 1800 sq ft G+1 duplex villa in Ranchi within 65 lakh"
              className="min-h-[44px] w-full rounded-lg border border-[#2e2c29] bg-[#24221f] px-4 py-3 text-sm text-[#faf9f5] placeholder-[#8e8b82] focus:border-[#cc5b2b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
            />
          </div>

          <div className="min-w-0">
            <label
              htmlFor="advisor-budget"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#a09d96]"
            >
              Target Budget (₹, Optional)
            </label>
            <input
              id="advisor-budget"
              type="number"
              inputMode="numeric"
              min="100000"
              step="50000"
              value={targetBudgetRaw}
              onChange={(e) => setTargetBudgetRaw(e.target.value)}
              placeholder="e.g. 6500000"
              className="min-h-[44px] w-full rounded-lg border border-[#2e2c29] bg-[#24221f] px-4 py-3 font-mono text-sm tabular-nums text-[#faf9f5] placeholder-[#8e8b82] focus:border-[#cc5b2b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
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
                className="cursor-pointer rounded-full border border-[#2e2c29] bg-[#24221f] px-3 py-1.5 text-left text-xs text-[#cbccc4] transition hover:border-[#cc5b2b] hover:text-[#faf9f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40"
              >
                {sample}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="min-h-[44px] w-full shrink-0 cursor-pointer rounded-lg bg-[#cc5b2b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b2491d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#181715] disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? "Analyzing..." : "Analyze & Optimize"}
          </button>
        </div>

        {errorMsg && (
          <p id="advisor-error" role="alert" className="text-sm text-[#f28b82]">
            {errorMsg}
          </p>
        )}
      </form>

      {analysis && (
        <div className="mt-6 space-y-5 border-t border-[#2e2c29] pt-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <p className="max-w-3xl text-sm leading-6 text-[#cbccc4]">
              {analysis.advisory.summary}
            </p>

            {analysis.advisory.budgetStatus !== "none" &&
              analysis.advisory.targetBudgetInr !== undefined && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-medium tabular-nums ${
                    analysis.advisory.budgetStatus === "within"
                      ? "bg-[#2f6f4e]/25 text-[#86efac]"
                      : analysis.advisory.budgetStatus === "tight"
                        ? "bg-[#e8a55a]/20 text-[#e8a55a]"
                        : "bg-[#c0392b]/25 text-[#fca5a5]"
                  }`}
                >
                  {analysis.advisory.budgetStatus === "within" ? (
                    <>
                      <CheckCircle2 size={14} aria-hidden="true" />
                      Within Budget (₹{" "}
                      {Math.abs(
                        analysis.advisory.deltaFromBudgetInr ?? 0
                      ).toLocaleString("en-IN")}{" "}
                      buffer)
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={14} aria-hidden="true" />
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
            <div className="whitespace-pre-line rounded-xl border border-[#cc5b2b]/40 bg-[#24221f] p-4 text-sm text-[#faf9f5]">
              {analysis.narrative}
            </div>
          )}

          {analysis.parsedBrief && (
            <div className="grid gap-3 rounded-xl border border-[#2e2c29] bg-[#24221f] p-4 text-xs md:grid-cols-2">
              <div>
                <div className="mb-1.5 font-mono uppercase tracking-wider text-[#a09d96]">
                  Extracted From Brief
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.parsedBrief.extractedFields.map((field) => (
                    <span
                      key={field}
                      className="rounded-md border border-[#3f3f3d] bg-[#181715] px-2.5 py-1 font-mono text-[11px] text-[#faf9f5]"
                    >
                      {field}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-mono uppercase tracking-wider text-[#a09d96]">
                  Assumptions Applied
                </div>
                {analysis.parsedBrief.assumptions.length === 0 ? (
                  <p className="text-[#cbccc4]">
                    All core inputs extracted explicitly from your brief.
                  </p>
                ) : (
                  <ul className="list-inside list-disc space-y-1 text-[#cbccc4]">
                    {analysis.parsedBrief.assumptions.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <div>
            <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-[#a09d96]">
              Top Structural Material Cost Drivers
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {analysis.advisory.topDrivers.map((d) => (
                <span
                  key={d}
                  className="rounded-lg border border-[#2e2c29] bg-[#24221f] px-3 py-1.5 font-mono text-[#faf9f5]"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>

          {analysis.advisory.recommendations.length > 0 && (
            <div>
              <div className="mb-3 font-mono text-[11px] uppercase tracking-wider text-[#a09d96]">
                Verified Optimization Scenarios
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {analysis.advisory.recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-col justify-between rounded-xl border border-[#2e2c29] bg-[#24221f] p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#faf9f5]">
                          {rec.title}
                        </h3>
                        <span
                          className={`shrink-0 font-mono text-xs font-semibold tabular-nums ${
                            rec.deltaInr <= 0
                              ? "text-[#86efac]"
                              : "text-[#e8a55a]"
                          }`}
                        >
                          {rec.deltaInr <= 0
                            ? `-₹ ${Math.abs(rec.deltaInr).toLocaleString(
                                "en-IN"
                              )}`
                            : `+₹ ${rec.deltaInr.toLocaleString("en-IN")}`}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-5 text-[#a09d96]">
                        {rec.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#2e2c29] pt-3 text-xs">
                      <span className="font-mono font-medium tabular-nums text-[#faf9f5]">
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
                        className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#e8a55a] hover:text-[#faf9f5]"
                      >
                        Apply Scenario
                        <ArrowRight size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] leading-4 text-[#8e8b82]">
            {analysis.advisory.limitations.join(" ")}
          </p>
        </div>
      )}
    </section>
  );
}

export default AiAdvisorPanel;
