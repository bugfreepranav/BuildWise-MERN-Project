import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#181715] px-6 text-center text-[#faf9f5]">
      <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-widest text-[#cc5b2b]">
        404 Error
      </p>
      <h1 className="mb-4 font-display text-5xl font-normal md:text-6xl">
        Page Not Found
      </h1>
      <p className="mb-8 max-w-md text-sm leading-6 text-[#a09d96]">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="flex flex-wrap justify-center gap-3.5">
        <Link
          to="/"
          className="rounded-lg bg-[#cc5b2b] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b2491d]"
        >
          Back to Home
        </Link>
        <Link
          to="/calculator"
          className="rounded-lg border border-[#2e2c29] bg-[#24221f] px-6 py-3 text-sm font-medium text-[#faf9f5] transition hover:border-[#6c6a64]"
        >
          Open Calculator
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
