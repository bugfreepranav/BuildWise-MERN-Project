import { CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  "Accurate Construction Cost Estimation",
  "Premium Quality Materials",
  "Experienced Engineers & Architects",
  "Transparent Pricing",
  "On-Time Project Delivery",
  "Customer Satisfaction Guaranteed",
];

function WhyChooseUs() {
  return (
    <section className="bg-slate-100 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 md:grid-cols-2">

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <span className="font-semibold text-orange-500">
            WHY CHOOSE US
          </span>

          <h2 className="mt-3 text-4xl font-bold text-slate-900">
            Building Your Dreams With Confidence
          </h2>

          <p className="mt-6 text-lg text-slate-600">
            We combine modern construction practices with intelligent
            estimation tools to help clients make informed decisions before
            starting their projects.
          </p>

          <div className="mt-8 space-y-4">
            {features.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <CheckCircle className="text-orange-500" size={22} />
                <span className="text-slate-700">{item}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="rounded-3xl bg-orange-500 p-10 text-white shadow-xl"
        >
          <h3 className="mb-6 text-3xl font-bold">
            Our Promise
          </h3>

          <p className="mb-6 leading-8">
            Every project is executed with complete transparency,
            professional planning and uncompromised quality standards.
          </p>

          <div className="grid grid-cols-2 gap-6">

            <div>
              <h2 className="text-4xl font-bold">500+</h2>
              <p>Projects</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold">20+</h2>
              <p>Years</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold">100%</h2>
              <p>Quality</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold">24/7</h2>
              <p>Support</p>
            </div>

          </div>
        </motion.div>

      </div>
    </section>
  );
}

export default WhyChooseUs;