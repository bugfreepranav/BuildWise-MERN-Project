import { motion } from "framer-motion";
import project1 from "../../assets/images/project1.png";
import project2 from "../../assets/images/project2.png";
import project3 from "../../assets/images/project3.png";

const projects = [
  {
    title: "Luxury Villa",
    location: "Ranchi, Jharkhand",
    image: project1,
    description:
      "A modern luxury villa built with premium materials, spacious interiors and elegant architecture.",
  },
  {
    title: "Commercial Complex",
    location: "Jamshedpur, Jharkhand",
    image: project2,
    description:
      "Multi-storey commercial building featuring office spaces, retail outlets and modern infrastructure.",
  },
  {
    title: "Apartment Residency",
    location: "Bokaro, Jharkhand",
    image: project3,
    description:
      "Premium residential apartments designed with comfort, safety and contemporary living in mind.",
  },
];

function ProjectsPreview() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-6">

        <div className="mb-14 text-center">
          <span className="font-semibold text-orange-500 uppercase">
            Our Projects
          </span>

          <h2 className="mt-3 text-4xl font-bold text-slate-900">
            Some Of Our Recent Work
          </h2>

          <p className="mx-auto mt-5 max-w-3xl text-lg text-slate-600">
            Explore a selection of residential and commercial projects
            completed with quality craftsmanship and timely delivery.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {projects.map((project, index) => (
            <motion.div
              key={index}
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

                <p className="text-slate-600">
                  {project.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default ProjectsPreview;