import { motion } from "framer-motion";
import ServiceCard from "./ServiceCard";

import { SERVICES } from "../../utils/constants";

import service1 from "../../assets/images/service1.png";
import service2 from "../../assets/images/service2.png";
import service3 from "../../assets/images/service3.png";

const images = {
  service1,
  service2,
  service3,
};

function Services() {
  const services = SERVICES.map((service) => ({
    ...service,
    image: images[service.image],
  }));

  return (
    <section className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-6">

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="mb-3 text-center font-semibold uppercase tracking-widest text-amber-500">
            Our Services
          </p>

          <h2 className="mb-4 text-center text-5xl font-bold text-slate-900">
            What We Build
          </h2>

          <p className="mx-auto mb-16 max-w-2xl text-center text-lg text-slate-600">
            From dream homes to commercial spaces, we provide complete
            construction solutions with quality, transparency and innovation.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              viewport={{ once: true }}
            >
              <ServiceCard service={service} />
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Services;