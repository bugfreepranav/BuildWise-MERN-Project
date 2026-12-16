import { Link } from "react-router-dom";

function Gallery() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center bg-slate-50 px-6 py-20 text-center">
      <h1 className="mb-4 text-4xl font-bold text-slate-900">
        Project Gallery
      </h1>
      <p className="mb-8 max-w-xl text-slate-600">
        Interactive category filtering and project showcase are scheduled for
        Phase 2.
      </p>
      <Link
        to="/projects"
        className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
      >
        View Featured Projects
      </Link>
    </section>
  );
}

export default Gallery;
