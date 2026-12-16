import { motion } from "framer-motion";
import { Star } from "lucide-react";

interface TestimonialItem {
  name: string;
  role: string;
  review: string;
}

const testimonials: readonly TestimonialItem[] = [
  {
    name: "Rahul Sharma",
    role: "Home Owner",
    review:
      "BuildWise gave us a realistic construction estimate and helped us align our floor plan with our actual budget.",
  },
  {
    name: "Priya Verma",
    role: "Architect",
    review:
      "Clean, transparent, and fast. The itemized BOQ breakdown and tier comparison make client scoping effortless.",
  },
  {
    name: "Amit Kumar",
    role: "Builder",
    review:
      "Saves hours during preliminary site discussions. Exporting the proposal PDF with charts makes client approvals much smoother.",
  },
];

function Testimonials() {
  return (
    <section className="border-b border-bw-border bg-bw-canvas py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 text-center">
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-bw-accent">
            Testimonials
          </span>

          <h2 className="mt-3 font-display text-4xl font-normal text-bw-ink md:text-5xl">
            Trusted Across Owners &amp; Builders
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base text-bw-body">
            Used by homeowners, architects, and contractors during early project
            scoping.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <motion.div
              key={item.name}
              whileHover={{ y: -4 }}
              className="flex flex-col justify-between rounded-2xl border border-bw-border bg-bw-soft p-7"
            >
              <div>
                <div className="mb-4 flex gap-1 text-bw-accent">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>

                <p className="mb-6 font-display text-lg italic leading-relaxed text-bw-body-strong">
                  &ldquo;{item.review}&rdquo;
                </p>
              </div>

              <div className="border-t border-bw-border pt-4">
                <h3 className="text-base font-semibold text-bw-ink">
                  {item.name}
                </h3>
                <p className="font-mono text-xs uppercase tracking-wider text-bw-muted">
                  {item.role}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
