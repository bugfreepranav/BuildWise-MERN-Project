import { motion } from "framer-motion";
import { PROJECTS } from "../../utils/constants";

function ProjectsPreview() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <span className="font-semibold uppercase text-orange-500">
            Our Projects
          </span>

          <h2 className="mt-3 text-4xl font-bold text-slate-900">
            Some Of Our Recent Work
          </h2>

          <p className="mx-auto mt-5 max-w-3xl text-lg text-slate-600">
            Explore a selection of residential and commercial projects completed
            with quality craftsmanship and timely delivery.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <motion.div
              key={project.title}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden rounded-3xl bg-white shadow-lg"
            >
              <img
                src={project.image}
                alt={project.title}
                className="h-64 w-full object-cover"
              />

              <div className="p-6">
                <p className="mb-2 text-sm font-semibold text-orange-500">
                  {project.location}
                </p>

                <h3 className="mb-3 text-2xl font-bold text-slate-900">
                  {project.title}
                </h3>

                <p className="text-slate-600">{project.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProjectsPreview;
