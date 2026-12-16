import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { SERVICES } from "../../utils/constants";
import { buildCalculatorUrl } from "../../utils/history";

interface ServicesPreviewProps {
  detailed?: boolean;
}

function ServicesPreview({ detailed = false }: ServicesPreviewProps) {
  return (
    <section className="border-b border-bw-border bg-bw-soft py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 text-center">
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-bw-accent">
            Our Services
          </span>

          <h2 className="mt-3 font-display text-4xl font-normal text-bw-ink md:text-5xl">
            Construction Solutions For Every Need
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-bw-body">
            From structural planning to turnkey execution, BuildWise brings
            transparent BOQ costing to residential and commercial builds.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SERVICES.map((service) => (
            <motion.div
              key={service.title}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col overflow-hidden rounded-2xl border border-bw-border bg-bw-surface"
            >
              <img
                src={service.image}
                alt={service.title}
                className="h-56 w-full border-b border-bw-border object-cover"
              />

              <div className="flex flex-1 flex-col p-6">
                <span className="mb-3 inline-block self-start rounded-full border border-bw-border bg-bw-card px-3 py-1 font-mono text-[11px] font-medium text-bw-ink">
                  {service.startingRate}
                </span>

                <h3 className="mb-2 text-xl font-semibold text-bw-ink">
                  {service.title}
                </h3>

                <p className="mb-6 flex-1 text-sm leading-6 text-bw-body">
                  {service.description}
                </p>

                {detailed && (
                  <ul className="mb-6 space-y-2 border-t border-bw-border pt-4 text-sm text-bw-body">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          size={15}
                          className="mt-1 shrink-0 text-bw-accent"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <Link
                  to={
                    detailed
                      ? buildCalculatorUrl({ type: service.calculatorType })
                      : "/services"
                  }
                  className="mt-auto inline-flex items-center gap-2 self-start rounded-lg bg-[#cc5b2b] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#b2491d]"
                >
                  {detailed ? "Estimate Cost" : "Learn More"}
                  <ArrowRight size={15} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ServicesPreview;
