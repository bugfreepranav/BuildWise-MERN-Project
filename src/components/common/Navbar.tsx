import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, User, X } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { COMPANY, NAV_LINKS } from "../../utils/constants";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    toast.info("Signed out.");
    navigate("/");
  };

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

        <ul className="hidden items-center gap-7 lg:flex">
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

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "border-orange-500 bg-orange-50 text-orange-600"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`
                }
              >
                <User size={15} />
                {user.name.split(" ")[0]}
              </NavLink>
              <button
                type="button"
                aria-label="Sign out"
                onClick={handleLogout}
                className="cursor-pointer rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Sign In
            </NavLink>
          )}

          <NavLink
            to="/calculator"
            className="rounded-xl bg-orange-500 px-5 py-2 font-semibold text-white transition hover:bg-orange-600"
          >
            Get Estimate
          </NavLink>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
          className="text-slate-900 lg:hidden"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t bg-white lg:hidden">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `block border-b px-6 py-3.5 font-medium transition ${
                  isActive
                    ? "bg-orange-50 text-orange-600"
                    : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}

          <NavLink
            to="/dashboard"
            onClick={() => setIsOpen(false)}
            className={({ isActive }) =>
              `block border-b px-6 py-3.5 font-medium transition ${
                isActive
                  ? "bg-orange-50 text-orange-600"
                  : "text-slate-700 hover:bg-slate-100"
              }`
            }
          >
            Dashboard
          </NavLink>

          <div className="space-y-2 p-4">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full cursor-pointer rounded-lg border border-slate-300 py-2.5 text-center font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sign Out ({user.name.split(" ")[0]})
              </button>
            ) : (
              <NavLink
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block w-full rounded-lg border border-slate-300 py-2.5 text-center font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sign In
              </NavLink>
            )}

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
