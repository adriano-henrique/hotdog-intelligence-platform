import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/#history', label: 'History', end: false },
  { to: '/api', label: 'API & SDK', end: false },
  { to: '/compliance', label: 'Compliance', end: false },
];

export default function TopNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto max-w-7xl px-6 flex items-center justify-between h-16">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-md bg-accent-700 dark:bg-accent-600 flex items-center justify-center text-white font-bold text-sm">
            HD
          </div>
          <div className="leading-tight">
            <Link
              to="/"
              className="font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight"
            >
              Frankfurter Vision Enterprise<sup className="text-[10px] ml-0.5">™</sup>
            </Link>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-500 font-mono">
              on-device classification platform
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm text-neutral-600 dark:text-neutral-400">
          {LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `transition ${
                  isActive
                    ? 'text-neutral-900 dark:text-neutral-100 font-medium'
                    : 'hover:text-neutral-900 dark:hover:text-neutral-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 rounded-full px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            On-device · zero egress
          </div>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden flex items-center justify-center h-9 w-9 rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-neutral-200 dark:border-neutral-800 px-6 py-3 flex flex-col gap-1 text-sm text-neutral-600 dark:text-neutral-400">
          {LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="py-2 hover:text-neutral-900 dark:hover:text-neutral-100 transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
