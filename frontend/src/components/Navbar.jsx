import { Link, NavLink } from "react-router-dom";
import { Menu, X, Sun, Moon, Briefcase } from "lucide-react";
import { useState } from "react";
import { useTheme } from "../contexts/ThemeContext.jsx";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/careers", label: "Careers" },
  { to: "/departments", label: "Departments" },
  { to: "/benefits", label: "Benefits" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 glass">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-lg">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
            <Briefcase size={18} />
          </span>
          <span className="bg-gradient-to-r from-brand-600 to-sky-500 bg-clip-text text-transparent">
            Acme Careers
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-brand-600 dark:text-brand-400"
                    : "text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={toggle} className="btn-ghost px-2.5 py-2" aria-label="Toggle theme">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link to="/dashboard/login" className="hidden btn-ghost md:inline-flex">
            HR Login
          </Link>
          <Link to="/careers" className="hidden btn-primary md:inline-flex">
            View Jobs
          </Link>
          <button onClick={() => setOpen((o) => !o)} className="btn-ghost px-2.5 py-2 md:hidden" aria-label="Menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

          {open && (
        <div className="md:hidden border-t border-slate-200 px-4 py-3 dark:border-slate-700">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {l.label}
              </NavLink>
            ))}
            <Link
              to="/dashboard/login"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-brand-600 hover:bg-slate-100 dark:text-brand-400 dark:hover:bg-slate-800"
            >
              HR Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
