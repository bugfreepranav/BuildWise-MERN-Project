import { motion } from "framer-motion";
import { MapPin, ArrowRight } from "lucide-react";

function ProjectCard({ project }) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden rounded-3xl bg-white shadow-lg"
    >
      <div className="overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          className="h-64 w-full object-cover transition duration-500 hover:scale-110"
        />
      </div>

      <div className="p-6">

        <div className="mb-3 flex items-center gap-2 text-amber-500">
          <MapPin size={18} />
          <span>{project.location}</span>
        </div>

        <h3 className="mb-3 text-2xl font-bold text-slate-900">
          {project.title}
        </h3>

        <p className="mb-6 text-slate-600">
          {project.description}
        </p>

        <button className="flex items-center gap-2 font-semibold text-amber-500 transition hover:gap-4">
          View Project
          <ArrowRight size={18} />
        </button>

      </div>
    </motion.div>
  );
}

export default ProjectCard;