import { useMemo } from "react";
import { ArrowRight, Link2, Lock } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import ResultCard from "../components/calculator/ResultCard";
import { calculateEstimate } from "../utils/estimator";
import { buildCalculatorUrl } from "../utils/history";
import { parseShareProposalParams } from "../utils/share";

function ShareProposal() {
  const [searchParams] = useSearchParams();
  const parsed = useMemo(
    () => parseShareProposalParams(searchParams),
    [searchParams]
  );

  const handleCopyCurrentUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Read-only proposal link copied.");
    } catch {
      toast.info("Copy the URL directly from your browser address bar.");
    }
  };

  if (!parsed.ok) {
    return (
      <div className="bw-grid-paper min-h-screen bg-bw-canvas px-4 py-12">
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border border-bw-border bg-bw-surface p-8 text-center"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-bw-accent">
            Shared Proposal
          </span>
          <h1 className="mt-2 font-display text-3xl font-normal text-bw-ink">
            Invalid or Incomplete Share Link
          </h1>
          <p className="mt-3 text-sm text-bw-muted">{parsed.error}</p>
          <Link
            to="/calculator"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#cc5b2b] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b2491d]"
          >
            Open Cost Calculator
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const result = calculateEstimate(parsed.input);
  const editUrl = buildCalculatorUrl(parsed.input);

  return (
    <div className="bw-grid-paper min-h-screen bg-bw-canvas px-3 py-8 sm:px-4 md:py-14">
      <div className="mx-auto max-w-5xl min-w-0 space-y-6">
        <section
          aria-labelledby="share-proposal-heading"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#2e2c29] bg-[#181715] p-5 text-[#faf9f5] sm:p-6"
        >
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#e8a55a]">
              <Lock size={12} aria-hidden="true" />
              Read-Only Shared Proposal
            </div>
            <h1
              id="share-proposal-heading"
              className="mt-1.5 break-words font-display text-3xl font-normal text-[#faf9f5] sm:text-4xl"
            >
              {parsed.label ?? "Construction Cost & BOQ Estimate"}
            </h1>
            <p className="mt-1.5 text-xs text-[#a09d96]">
              All figures are recomputed deterministically from validated link
              parameters using indicative baseline rates.
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={handleCopyCurrentUrl}
              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#3f3f3d] bg-[#24221f] px-4 py-2.5 text-xs font-medium text-[#faf9f5] transition hover:border-[#cc5b2b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b]/40 sm:flex-none"
            >
              <Link2 size={14} aria-hidden="true" />
              Copy Link
            </button>
            <Link
              to={editUrl}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#cc5b2b] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#b2491d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b] sm:flex-none"
            >
              Open in Calculator
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <ResultCard result={result} showShareButton={false} />
      </div>
    </div>
  );
}

export default ShareProposal;
