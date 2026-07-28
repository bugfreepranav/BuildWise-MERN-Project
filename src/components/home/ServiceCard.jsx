import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

function ServiceCard({ service }) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden rounded-3xl bg-white shadow-lg"
    >
      <div className="overflow-hidden">
        <img
          src={service.image}
          alt={service.title}
          className="h-64 w-full object-cover transition duration-500 hover:scale-110"
        />
      </div>

      <div className="p-6">

        <h3 className="mb-3 text-2xl font-bold text-slate-900">
          {service.title}
        </h3>

        <p className="mb-6 text-slate-600">
          {service.description}
        </p>

        <button className="flex items-center gap-2 font-semibold text-amber-500 transition hover:gap-4">
          Learn More
          <ArrowRight size={18} />
        </button>

      </div>
    </motion.div>
  );
}

export default ServiceCard;