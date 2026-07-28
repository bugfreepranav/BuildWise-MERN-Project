import { motion } from "framer-motion";
import service1 from "../../assets/images/service1.png";
import service2 from "../../assets/images/service2.png";
import service3 from "../../assets/images/service3.png";
import { Link } from "react-router-dom";
const services = [
  {
    title: "Residential Construction",
    image: service1,
    description:
      "Modern homes designed with premium materials, smart planning and exceptional craftsmanship.",
  },
  {
    title: "Commercial Construction",
    image: service2,
    description:
      "Office buildings, retail spaces and commercial complexes delivered on time and within budget.",
  },
  {
    title: "Interior Design",
    image: service3,
    description:
      "Elegant interior solutions that combine aesthetics, comfort and functionality.",
  },
];

function ServicesPreview() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-6xl px-6">

        <div className="mb-14 text-center">
          <span className="font-semibold text-orange-500">
            OUR SERVICES
          </span>

          <h2 className="mt-3 text-4xl font-bold text-slate-900">
            Construction Solutions For Every Need
          </h2>

          <p className="mx-auto mt-5 max-w-3xl text-lg text-slate-600">
            From concept to completion, BuildWise provides complete
            construction and estimation services with quality, transparency
            and innovation.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {services.map((service, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden rounded-3xl bg-white shadow-lg"
            >
              <img
                src={service.image}
                alt={service.title}
                className="h-60 w-full object-cover"
              />

              <div className="p-7">
                <h3 className="mb-3 text-2xl font-bold text-slate-900">
                  {service.title}
                </h3>

                <p className="mb-6 text-slate-600">
                  {service.description}
                </p>

                <Link
                 to="/services"
                  className="inline-block rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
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