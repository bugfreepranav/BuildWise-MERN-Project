import { Link } from "react-router-dom";

function Login() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-6 text-center">
      <h1 className="mb-4 text-4xl font-bold text-slate-900">
        Sign In to BuildWise
      </h1>
      <p className="mb-8 max-w-md text-slate-600">
        User authentication and saved estimates are planned for the Phase 3–4
        MERN backend milestone.
      </p>
      <Link
        to="/calculator"
        className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
      >
        Try Cost Calculator
      </Link>
    </div>
  );
}

export default Login;
