import { CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { WHY_CHOOSE_US_FEATURES } from "../../utils/constants";

function WhyChooseUs() {
  return (
    <section className="border-b border-bw-border bg-bw-soft py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-bw-accent">
            Why Choose Us
          </span>

          <h2 className="mt-3 font-display text-4xl font-normal text-bw-ink">
            Building Your Vision With Full Cost Clarity
          </h2>

          <p className="mt-5 text-base leading-7 text-bw-body">
            We pair field-tested construction standards with transparent BOQ
            estimation tools so owners and engineers decide with zero surprises.
          </p>

          <div className="mt-7 space-y-3.5">
            {WHY_CHOOSE_US_FEATURES.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle className="shrink-0 text-bw-accent" size={18} />
                <span className="text-sm font-medium text-bw-body-strong">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-[#2e2c29] bg-[#181715] p-9 text-[#faf9f5]"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-[#e8a55a]">
            Engineering Standard
          </span>
          <h3 className="mt-2 font-display text-3xl font-normal">
            Our Commitment
          </h3>

          <p className="mt-4 text-sm leading-7 text-[#a09d96]">
            Every estimate reconciles material quantities, structural steel &amp;
            cement baselines, and finishing tiers transparently.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#2e2c29] pt-6">
            <div>
              <div className="font-display text-4xl text-[#cc5b2b]">500+</div>
              <p className="mt-1 font-mono text-xs uppercase text-[#a09d96]">
                Projects
              </p>
            </div>
            <div>
              <div className="font-display text-4xl text-[#cc5b2b]">20+</div>
              <p className="mt-1 font-mono text-xs uppercase text-[#a09d96]">
                Years
              </p>
            </div>
            <div>
              <div className="font-display text-4xl text-[#cc5b2b]">100%</div>
              <p className="mt-1 font-mono text-xs uppercase text-[#a09d96]">
                BOQ Clarity
              </p>
            </div>
            <div>
              <div className="font-display text-4xl text-[#cc5b2b]">24/7</div>
              <p className="mt-1 font-mono text-xs uppercase text-[#a09d96]">
                Planning Access
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
