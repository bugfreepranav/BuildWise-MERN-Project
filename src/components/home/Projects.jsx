import { motion } from "framer-motion";
import ProjectCard from "./ProjectCard";
import { PROJECTS } from "../../utils/constants";

import project1 from "../../assets/images/project1.png";
import project2 from "../../assets/images/project2.png";
import project3 from "../../assets/images/project3.png";

const images = {
  project1,
  project2,
  project3,
};

function Projects() {
  const projects = PROJECTS.map((project) => ({
    ...project,
    image: images[project.image],
  }));

  return (
    <section className="bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-6">

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <p className="font-semibold uppercase tracking-widest text-amber-500">
            Featured Projects
          </p>

          <h2 className="mt-3 text-5xl font-bold text-slate-900">
            Our Latest Work
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Explore some of our successfully completed residential,
            commercial and interior projects.
          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              viewport={{ once: true }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Projects;