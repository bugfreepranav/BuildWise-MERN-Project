import { motion } from "framer-motion";
import { ClipboardList, PencilRuler, Hammer, KeyRound } from "lucide-react";
import type { ReactNode } from "react";

interface ProcessStep {
  icon: ReactNode;
  title: string;
  description: string;
}

const steps: readonly ProcessStep[] = [
  {
    icon: <ClipboardList size={26} />,
    title: "Planning",
    description:
      "Capture footprint requirements, generate BOQ estimates, and lock project budget.",
  },
  {
    icon: <PencilRuler size={26} />,
    title: "Design",
    description:
      "Produce architectural floor plans, structural grids, and MEP layouts.",
  },
  {
    icon: <Hammer size={26} />,
    title: "Construction",
    description:
      "Execute structural and finishing milestones with certified material grades.",
  },
  {
    icon: <KeyRound size={26} />,
    title: "Handover",
    description:
      "Complete QA inspection, snag rectification, and final site delivery.",
  },
];

function ProcessTimeline() {
  return (
    <section className="border-b border-bw-border bg-bw-canvas py-20">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mb-14 text-center"
        >
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-bw-accent">
            Our Process
          </span>

          <h2 className="mt-3 font-display text-4xl font-normal text-bw-ink md:text-5xl">
            How We Take Projects From Brief To Handover
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base text-bw-body">
            A structured four-stage workflow designed for predictability on
            timeline and spend.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-bw-border bg-bw-card p-7"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-bw-border bg-bw-canvas text-bw-accent">
                  {step.icon}
                </div>
                <span className="font-mono text-xs font-semibold text-bw-muted">
                  STEP 0{index + 1}
                </span>
              </div>

              <h3 className="mb-2 text-xl font-semibold text-bw-ink">
                {step.title}
              </h3>
              <p className="text-sm leading-6 text-bw-body">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProcessTimeline;
