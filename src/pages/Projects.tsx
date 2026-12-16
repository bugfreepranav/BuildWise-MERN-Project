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
    <div className="bg-slate-50">
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h1 className="mb-4 text-5xl font-bold">Projects Portfolio</h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-300">
            Filter representative builds by category or load any project
            directly into the BuildWise cost calculator.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {PROJECT_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-orange-500 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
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
