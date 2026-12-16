import { Link } from "react-router-dom";
import { COMPANY } from "../../utils/constants";

function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="text-2xl font-bold text-white">
            {COMPANY.name}
            <span className="text-orange-500">.</span>
          </Link>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            Construction cost estimation, BOQ material planning, and transparent
            budget breakdowns for residential and commercial builds.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
            Explore
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/about" className="hover:text-orange-400">
                About
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-orange-400">
                Services
              </Link>
            </li>
            <li>
              <Link to="/projects" className="hover:text-orange-400">
                Projects
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="hover:text-orange-400">
                Gallery
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
            Tools
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/calculator" className="hover:text-orange-400">
                Cost Calculator
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-orange-400">
                Saved Estimates
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-orange-400">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-orange-400">
                Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
            Contact
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>{COMPANY.phone}</li>
            <li>{COMPANY.email}</li>
            <li>{COMPANY.location}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 px-6 py-5 text-center text-xs text-slate-500">
        © 2026 {COMPANY.name}. All rights reserved. Preliminary estimates are
        for planning guidance only.
      </div>
    </footer>
  );
}

export default Footer;
