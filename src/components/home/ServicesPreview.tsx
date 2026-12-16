import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { SERVICES } from "../../utils/constants";

function ServicesPreview() {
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
                <h3 className="mb-3 text-2xl font-bold text-slate-900">
                  {service.title}
                </h3>

                <p className="mb-6 flex-1 text-slate-600">
                  {service.description}
                </p>

                <Link
                  to="/services"
                  className="mt-auto inline-block self-start rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
                >
                  Learn More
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
