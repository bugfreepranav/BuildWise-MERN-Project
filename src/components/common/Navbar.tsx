import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { COMPANY, NAV_LINKS } from "../../utils/constants";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <NavLink
          to="/"
          onClick={() => setIsOpen(false)}
          className="text-2xl font-bold text-slate-900"
        >
          {COMPANY.name}
          <span className="text-orange-500">.</span>
        </NavLink>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.name}>
              <NavLink
                to={link.path}
                className={({ isActive }) =>
                  `font-medium transition ${
                    isActive
                      ? "text-orange-500"
                      : "text-slate-700 hover:text-orange-500"
                  }`
                }
              >
                {link.name}
              </NavLink>
            </li>
          ))}
        </ul>

        <NavLink
          to="/calculator"
          className="hidden rounded-xl bg-orange-500 px-5 py-2 font-semibold text-white transition hover:bg-orange-600 md:inline-block"
        >
          Get Estimate
        </NavLink>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
          className="text-slate-900 md:hidden"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t bg-white md:hidden">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `block border-b px-6 py-4 font-medium transition ${
                  isActive
                    ? "bg-orange-50 text-orange-600"
                    : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}

          <div className="p-4">
            <NavLink
              to="/calculator"
              onClick={() => setIsOpen(false)}
              className="block w-full rounded-lg bg-orange-500 py-3 text-center font-semibold text-white transition hover:bg-orange-600"
            >
              Get Estimate
            </NavLink>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
