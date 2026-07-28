import { motion } from "framer-motion";
import { STATS } from "../../utils/constants";

function Stats() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-6">

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="grid gap-8 md:grid-cols-3"
        >

          {STATS.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: index * 0.2,
              }}
              viewport={{ once: true }}
              whileHover={{
                y: -8,
                scale: 1.03,
              }}
              className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg transition"
            >
              <h2 className="mb-2 text-5xl font-bold text-amber-500">
                {item.value}
              </h2>

              <h3 className="mb-2 text-xl font-semibold text-slate-900">
                {item.title}
              </h3>

              <p className="text-slate-500">
                {item.description}
              </p>

            </motion.div>
          ))}

        </motion.div>
      </div>
    </section>
  );
}

export default Stats;