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
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 text-center">
          <span className="font-semibold text-orange-500">OUR SERVICES</span>

          <h2 className="mt-3 text-4xl font-bold text-slate-900">
            Construction Solutions For Every Need
          </h2>

          <p className="mx-auto mt-5 max-w-3xl text-lg text-slate-600">
            From concept to completion, BuildWise provides complete construction
            and estimation services with quality, transparency and innovation.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {SERVICES.map((service) => (
            <motion.div
              key={service.title}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg"
            >
              <img
                src={service.image}
                alt={service.title}
                className="h-60 w-full object-cover"
              />

              <div className="flex flex-1 flex-col p-7">
                <span className="mb-3 inline-block self-start rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                  {service.startingRate}
                </span>

                <h3 className="mb-3 text-2xl font-bold text-slate-900">
                  {service.title}
                </h3>

                <p className="mb-6 flex-1 text-slate-600">
                  {service.description}
                </p>

                {detailed && (
                  <ul className="mb-6 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          size={16}
                          className="mt-0.5 shrink-0 text-orange-500"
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
                  className="mt-auto inline-flex items-center gap-2 self-start rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
                >
                  {detailed ? "Estimate Cost" : "Learn More"}
                  <ArrowRight size={16} />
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
