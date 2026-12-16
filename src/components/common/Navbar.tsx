import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, User, X } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { COMPANY, NAV_LINKS } from "../../utils/constants";
import ThemeToggle from "./ThemeToggle";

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
    <nav className="sticky top-0 z-50 border-b border-bw-border bg-bw-canvas/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        <NavLink
          to="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-2.5 text-bw-ink"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent bg-[#181715] font-mono text-xs font-semibold text-[#faf9f5] dark:border-[#383530] dark:bg-[#24221f]">
            BW
          </span>
          <span className="font-display text-2xl font-medium tracking-tight">
            {COMPANY.name}
            <span className="text-[#cc5b2b]">.</span>
          </span>
        </NavLink>

        <ul className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.name}>
              <NavLink
                to={link.path}
                className={({ isActive }) =>
                  `text-sm font-medium transition ${
                    isActive
                      ? "text-bw-accent"
                      : "text-bw-body hover:text-bw-ink"
                  }`
                }
              >
                {link.name}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle compact />

          {user ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? "border-[#cc5b2b] bg-bw-accent-soft text-bw-accent"
                      : "border-bw-border bg-bw-surface text-bw-ink hover:bg-bw-soft"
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
                className="cursor-pointer rounded-lg border border-transparent p-2 text-bw-muted transition hover:border-bw-border hover:bg-bw-soft hover:text-bw-ink"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-bw-body transition hover:bg-bw-card hover:text-bw-ink"
            >
              Sign In
            </NavLink>
          )}

          <NavLink
            to="/calculator"
            className="rounded-lg bg-[#cc5b2b] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#b2491d]"
          >
            Get Estimate
          </NavLink>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
          className="text-bw-ink lg:hidden"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-bw-border bg-bw-canvas lg:hidden">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `block border-b border-bw-border-subtle px-6 py-3.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-bw-accent-soft text-bw-accent"
                    : "text-bw-body hover:bg-bw-soft"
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
              `block border-b border-bw-border-subtle px-6 py-3.5 text-sm font-medium transition ${
                isActive
                  ? "bg-bw-accent-soft text-bw-accent"
                  : "text-bw-body hover:bg-bw-soft"
              }`
            }
          >
            Dashboard
          </NavLink>

          <div className="space-y-3 p-4">
            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-bw-muted">
                Appearance
              </div>
              <ThemeToggle compact={false} />
            </div>

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full cursor-pointer rounded-lg border border-bw-border bg-bw-surface py-2.5 text-center text-sm font-medium text-bw-ink hover:bg-bw-soft"
              >
                Sign Out ({user.name.split(" ")[0]})
              </button>
            ) : (
              <NavLink
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block w-full rounded-lg border border-bw-border bg-bw-surface py-2.5 text-center text-sm font-medium text-bw-ink hover:bg-bw-soft"
              >
                Sign In
              </NavLink>
            )}

            <NavLink
              to="/calculator"
              onClick={() => setIsOpen(false)}
              className="block w-full rounded-lg bg-[#cc5b2b] py-3 text-center text-sm font-medium text-white transition hover:bg-[#b2491d]"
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
