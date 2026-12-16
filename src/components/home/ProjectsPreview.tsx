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
    <section className="border-b border-bw-border bg-bw-canvas py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <span className="font-mono text-xs font-medium uppercase tracking-widest text-bw-accent">
            Our Projects
          </span>

          <h2 className="mt-3 font-display text-4xl font-normal text-bw-ink md:text-5xl">
            Representative Portfolio
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-bw-body">
            Explore residential and commercial builds with verified footprint,
            floor, timeline, and budget benchmarks.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((project) => (
            <motion.div
              key={project.id}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col overflow-hidden rounded-2xl border border-bw-border bg-bw-surface"
            >
              <div className="relative border-b border-bw-border">
                <img
                  src={project.image}
                  alt={project.title}
                  className="h-60 w-full object-cover"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full border border-[#2e2c29] bg-[#181715]/90 px-3 py-1 font-mono text-[11px] font-medium text-[#faf9f5]">
                  {project.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="mb-2 flex items-center gap-1.5 font-mono text-xs font-medium text-bw-accent">
                  <MapPin size={14} />
                  <span>{project.location}</span>
                </div>

                <h3 className="mb-2 text-xl font-semibold text-bw-ink">
                  {project.title}
                </h3>

                <p className="mb-5 flex-1 text-sm leading-6 text-bw-body">
                  {project.description}
                </p>

                <div className="mb-5 grid grid-cols-3 divide-x divide-bw-border rounded-xl border border-bw-border bg-bw-soft py-2.5 text-center text-xs">
                  <div className="px-2">
                    <div className="font-mono text-[10px] uppercase text-bw-muted">
                      Footprint
                    </div>
                    <div className="mt-0.5 font-mono font-semibold tabular-nums text-bw-ink">
                      {project.areaSqft.toLocaleString("en-IN")} sq.ft
                    </div>
                  </div>
                  <div className="px-2">
                    <div className="font-mono text-[10px] uppercase text-bw-muted">
                      Floors
                    </div>
                    <div className="mt-0.5 font-mono font-semibold tabular-nums text-bw-ink">
                      {project.floors}
                    </div>
                  </div>
                  <div className="px-2">
                    <div className="font-mono text-[10px] uppercase text-bw-muted">
                      Budget
                    </div>
                    <div className="mt-0.5 font-mono font-semibold tabular-nums text-bw-ink">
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
                  className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-bw-accent transition hover:gap-3 hover:text-[#b2491d]"
                >
                  Estimate Similar Project
                  <ArrowRight size={15} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {showViewAll && (
          <div className="mt-12 flex flex-wrap justify-center gap-3.5">
            <Link
              to="/projects"
              className="rounded-lg border border-transparent bg-[#181715] px-6 py-3 text-sm font-medium text-[#faf9f5] transition hover:bg-[#252320] dark:border-[#383530] dark:bg-[#24221f] dark:hover:bg-[#2e2b27]"
            >
              View All Projects
            </Link>
            <Link
              to="/gallery"
              className="rounded-lg border border-bw-input-border bg-bw-surface px-6 py-3 text-sm font-medium text-bw-ink transition hover:bg-bw-card"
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
