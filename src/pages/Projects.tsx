import { useState } from "react";
import ProjectsPreview from "../components/home/ProjectsPreview";
import ContactCTA from "../components/home/ContactCTA";
import {
  PROJECTS,
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "../utils/constants";

function Projects() {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ProjectCategory
  >("All");

  const filteredProjects =
    selectedCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === selectedCategory);

  return (
    <div className="bg-bw-canvas">
      <section className="border-b border-[#2e2c29] bg-[#181715] py-16 text-[#faf9f5]">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-[#e8a55a]">
            Case Studies
          </span>
          <h1 className="mt-3 font-display text-5xl font-normal md:text-6xl">
            Projects Portfolio
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#a09d96]">
            Filter representative builds by category or load any project
            directly into the BuildWise cost calculator.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {PROJECT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-full px-5 py-2 font-mono text-xs font-medium transition ${
                    active
                      ? "bg-[#cc5b2b] text-white"
                      : "border border-[#2e2c29] bg-[#24221f] text-[#cbccc4] hover:border-[#6c6a64] hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <ProjectsPreview items={filteredProjects} showViewAll={false} />
      <ContactCTA />
    </div>
  );
}

export default Projects;
