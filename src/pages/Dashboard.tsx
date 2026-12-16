import { Link } from "react-router-dom";

function Dashboard() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-6 text-center">
      <h1 className="mb-4 text-4xl font-bold text-slate-900">
        Project Dashboard
      </h1>
      <p className="mb-8 max-w-md text-slate-600">
        Saved estimate analytics and project tracking are planned for Phase 4.
      </p>
      <Link
        to="/"
        className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
      >
        Back to Home
      </Link>
    </div>
  );
}

export default Dashboard;
