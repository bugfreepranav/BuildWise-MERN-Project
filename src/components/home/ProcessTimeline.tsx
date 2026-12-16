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
    icon: <ClipboardList size={34} />,
    title: "Planning",
    description:
      "Understand client requirements, prepare estimates and finalize the project scope.",
  },
  {
    icon: <PencilRuler size={34} />,
    title: "Design",
    description:
      "Create architectural plans, structural layouts and detailed construction drawings.",
  },
  {
    icon: <Hammer size={34} />,
    title: "Construction",
    description:
      "Execute the project using premium materials while maintaining quality standards.",
  },
  {
    icon: <KeyRound size={34} />,
    title: "Handover",
    description:
      "Final inspection, quality checks and successful delivery of the completed project.",
  },
];

function ProcessTimeline() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <span className="font-semibold text-orange-500">OUR PROCESS</span>

          <h2 className="mt-3 text-4xl font-bold text-slate-900">
            How We Build Your Dream Project
          </h2>

          <p className="mx-auto mt-5 max-w-3xl text-lg text-slate-600">
            A streamlined workflow that ensures every construction project is
            completed efficiently, transparently and on schedule.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
              viewport={{ once: true }}
              whileHover={{ y: -8 }}
              className="rounded-3xl bg-slate-50 p-8 text-center shadow-lg"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                {step.icon}
              </div>

              <div className="mb-3 text-sm font-bold text-orange-500">
                STEP {index + 1}
              </div>

              <h3 className="mb-4 text-2xl font-bold">{step.title}</h3>
              <p className="text-slate-600">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProcessTimeline;
