import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";
import { Link } from "react-router-dom";
import {
  PROJECTS,
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "../utils/constants";
import { buildCalculatorUrl } from "../utils/history";

function Gallery() {
  const [category, setCategory] = useState<"All" | ProjectCategory>("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleItems =
    category === "All"
      ? PROJECTS
      : PROJECTS.filter((item) => item.category === category);

  const activeItem =
    activeIndex !== null && visibleItems[activeIndex]
      ? visibleItems[activeIndex]
      : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleItems.length
        );
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, visibleItems.length]);

  const handleCategoryChange = (nextCategory: "All" | ProjectCategory) => {
    setCategory(nextCategory);
    setActiveIndex(null);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <h1 className="mb-4 text-5xl font-bold">Project Gallery</h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-300">
            Click any architectural showcase to inspect project specs or launch a
            matching estimate.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {PROJECT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
                  category === cat
                    ? "bg-orange-500 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative cursor-pointer overflow-hidden rounded-3xl bg-white text-left shadow-lg transition hover:-translate-y-1"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white">
                  {item.category}
                </span>
              </div>
              <div className="p-5">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-orange-500">
                  <MapPin size={14} />
                  <span>{item.location}</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {item.areaSqft.toLocaleString("en-IN")} sq.ft · {item.floors}{" "}
                  {item.floors === 1 ? "Floor" : "Floors"} · {item.budgetDisplay}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close gallery lightbox"
              onClick={() => setActiveIndex(null)}
              className="absolute right-4 top-4 z-10 cursor-pointer rounded-full bg-slate-950/75 p-2 text-white transition hover:bg-slate-900"
            >
              <X size={20} />
            </button>

            <div className="relative bg-slate-900">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="max-h-[60vh] w-full object-cover"
              />
              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous project"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + visibleItems.length) %
                          visibleItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-slate-950/70 p-2 text-white hover:bg-slate-900"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % visibleItems.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-slate-950/70 p-2 text-white hover:bg-slate-900"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                  {activeItem.category}
                </span>
                <span className="text-sm font-semibold text-slate-600">
                  {activeItem.location}
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-bold text-slate-900">
                {activeItem.title}
              </h2>
              <p className="mt-2 text-slate-600">{activeItem.description}</p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                <div className="text-sm text-slate-700">
                  <strong>{activeItem.areaSqft.toLocaleString("en-IN")} sq.ft</strong>{" "}
                  · {activeItem.floors}{" "}
                  {activeItem.floors === 1 ? "Floor" : "Floors"} ·{" "}
                  {activeItem.duration} ·{" "}
                  <strong>{activeItem.budgetDisplay}</strong>
                </div>

                <Link
                  to={buildCalculatorUrl({
                    area: activeItem.areaSqft,
                    type: activeItem.calculatorType,
                    quality: activeItem.quality,
                    floors: activeItem.floors,
                  })}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  Estimate Similar
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Gallery;
