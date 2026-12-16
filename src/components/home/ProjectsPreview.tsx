import { motion } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { PROJECTS, type ProjectItem } from "../../utils/constants";
import { buildCalculatorUrl } from "../../utils/history";

interface ProjectsPreviewProps {
  items?: readonly ProjectItem[];
  showViewAll?: boolean;
}

function ProjectsPreview({
  items = PROJECTS.slice(0, 3),
  showViewAll = true,
}: ProjectsPreviewProps) {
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
            Explore residential and commercial projects with real built-up
            footprints, timelines, and budget benchmarks.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {items.map((project) => (
            <motion.div
              key={project.id}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg"
            >
              <div className="relative">
                <img
                  src={project.image}
                  alt={project.title}
                  className="h-64 w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white">
                  {project.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-orange-500">
                  <MapPin size={15} />
                  <span>{project.location}</span>
                </div>

                <h3 className="mb-3 text-2xl font-bold text-slate-900">
                  {project.title}
                </h3>

                <p className="mb-5 flex-1 text-slate-600">
                  {project.description}
                </p>

                <div className="mb-5 grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-center text-xs">
                  <div>
                    <div className="text-slate-500">Footprint</div>
                    <div className="font-bold text-slate-900">
                      {project.areaSqft.toLocaleString("en-IN")} sq.ft
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Floors</div>
                    <div className="font-bold text-slate-900">
                      {project.floors}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Est. Budget</div>
                    <div className="font-bold text-slate-900">
                      {project.budgetDisplay}
                    </div>
                  </div>
                </div>

                <Link
                  to={buildCalculatorUrl({
                    area: project.areaSqft,
                    type: project.calculatorType,
                    quality: project.quality,
                    floors: project.floors,
                  })}
                  className="mt-auto inline-flex items-center gap-2 font-semibold text-orange-600 transition hover:gap-3"
                >
                  Estimate Similar Project
                  <ArrowRight size={16} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {showViewAll && (
          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Link
              to="/projects"
              className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-800"
            >
              View All Projects
            </Link>
            <Link
              to="/gallery"
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-800 transition hover:bg-slate-100"
            >
              Browse Gallery
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProjectsPreview;
