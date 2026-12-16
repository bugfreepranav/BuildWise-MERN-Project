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
    <div className="min-h-screen bg-bw-canvas">
      <section className="border-b border-[#2e2c29] bg-[#181715] py-16 text-[#faf9f5]">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <span className="font-mono text-xs uppercase tracking-widest text-[#e8a55a]">
            Visual Index
          </span>
          <h1 className="mt-3 font-display text-5xl font-normal md:text-6xl">
            Project Gallery
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#a09d96]">
            Select any architectural showcase to inspect specs or launch a
            matching estimate.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            {PROJECT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`cursor-pointer rounded-full px-5 py-2 font-mono text-xs font-medium transition ${
                  category === cat
                    ? "bg-[#cc5b2b] text-white"
                    : "border border-[#2e2c29] bg-[#24221f] text-[#cbccc4] hover:border-[#6c6a64] hover:text-white"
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
              className="group relative cursor-pointer overflow-hidden rounded-2xl border border-bw-border bg-bw-surface text-left transition hover:-translate-y-1"
            >
              <div className="relative h-60 overflow-hidden border-b border-bw-border">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full border border-[#2e2c29] bg-[#181715]/90 px-3 py-1 font-mono text-[11px] font-medium text-[#faf9f5]">
                  {item.category}
                </span>
              </div>
              <div className="p-5">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-xs font-medium text-bw-accent">
                  <MapPin size={13} />
                  <span>{item.location}</span>
                </div>
                <h2 className="font-sans text-lg font-semibold tracking-normal text-bw-ink">
                  {item.title}
                </h2>
                <p className="mt-1 font-mono text-xs tabular-nums text-bw-muted">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-3xl overflow-hidden rounded-2xl border border-bw-border bg-bw-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close gallery lightbox"
              onClick={() => setActiveIndex(null)}
              className="absolute right-4 top-4 z-10 cursor-pointer rounded-full border border-[#2e2c29] bg-[#181715]/85 p-2 text-[#faf9f5] transition hover:bg-[#181715]"
            >
              <X size={18} />
            </button>

            <div className="relative bg-[#181715]">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                className="max-h-[58vh] w-full object-cover"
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
                    className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full border border-[#2e2c29] bg-[#181715]/80 p-2 text-white hover:bg-[#181715]"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % visibleItems.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full border border-[#2e2c29] bg-[#181715]/80 p-2 text-white hover:bg-[#181715]"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-bw-border bg-bw-card px-3 py-1 font-mono text-xs font-medium text-bw-ink">
                  {activeItem.category}
                </span>
                <span className="font-mono text-xs font-medium text-bw-muted">
                  {activeItem.location}
                </span>
              </div>

              <h2 className="mt-3 font-display text-3xl font-normal text-bw-ink">
                {activeItem.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-bw-body">
                {activeItem.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-bw-border pt-5">
                <div className="font-mono text-xs tabular-nums text-bw-body">
                  <strong>
                    {activeItem.areaSqft.toLocaleString("en-IN")} sq.ft
                  </strong>{" "}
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
                  className="inline-flex items-center gap-2 rounded-lg bg-[#cc5b2b] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#b2491d]"
                >
                  Estimate Similar
                  <ArrowRight size={15} />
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
