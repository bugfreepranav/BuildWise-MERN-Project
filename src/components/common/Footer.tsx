import { Link } from "react-router-dom";
import { COMPANY } from "../../utils/constants";

function Footer() {
  return (
    <footer className="border-t border-[#2e2c29] bg-[#181715] text-[#a09d96]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="font-display text-2xl font-medium text-[#faf9f5]">
            {COMPANY.name}
            <span className="text-[#cc5b2b]">.</span>
          </Link>
          <p className="mt-3 text-sm leading-6 text-[#a09d96]">
            Architectural construction cost estimation, itemized BOQ material
            planning, and transparent budget analysis.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-mono text-xs font-medium uppercase tracking-widest text-[#faf9f5]">
            Explore
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/about" className="transition hover:text-[#faf9f5]">
                About
              </Link>
            </li>
            <li>
              <Link to="/services" className="transition hover:text-[#faf9f5]">
                Services
              </Link>
            </li>
            <li>
              <Link to="/projects" className="transition hover:text-[#faf9f5]">
                Projects
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="transition hover:text-[#faf9f5]">
                Gallery
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-mono text-xs font-medium uppercase tracking-widest text-[#faf9f5]">
            Tools
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/calculator" className="transition hover:text-[#faf9f5]">
                Cost Calculator
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="transition hover:text-[#faf9f5]">
                Saved Estimates
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition hover:text-[#faf9f5]">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition hover:text-[#faf9f5]">
                Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-mono text-xs font-medium uppercase tracking-widest text-[#faf9f5]">
            Contact
          </h3>
          <ul className="space-y-2.5 font-mono text-xs text-[#a09d96]">
            <li>{COMPANY.phone}</li>
            <li>{COMPANY.email}</li>
            <li className="font-sans text-sm">{COMPANY.location}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#2e2c29] px-6 py-5 text-center font-mono text-xs text-[#8e8b82]">
        © 2026 {COMPANY.name}. All rights reserved. Preliminary estimates are
        for planning guidance only.
      </div>
    </footer>
  );
}

export default Footer;
