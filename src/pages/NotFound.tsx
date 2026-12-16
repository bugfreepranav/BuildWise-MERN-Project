import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 px-6 text-center text-white">
      <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-orange-500">
        404 Error
      </p>
      <h1 className="mb-4 text-5xl font-bold">Page Not Found</h1>
      <p className="mb-8 max-w-md text-slate-300">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link
          to="/"
          className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
        >
          Back to Home
        </Link>
        <Link
          to="/calculator"
          className="rounded-xl border border-slate-600 px-6 py-3 font-semibold text-white transition hover:bg-slate-800"
        >
          Open Calculator
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
