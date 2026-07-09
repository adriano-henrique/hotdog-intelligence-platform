export default function TopNav() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto max-w-7xl px-6 flex items-center justify-between h-16">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-md bg-amber-500 flex items-center justify-center text-white font-bold text-sm">
            HD
          </div>
          <div className="leading-tight">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
              Frankfurter Vision Enterprise<sup className="text-[10px] ml-0.5">™</sup>
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-500 font-mono">
              on-device classification platform
            </div>
          </div>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-600 dark:text-zinc-400">
          <a className="hover:text-zinc-900 dark:hover:text-zinc-100 transition" href="#dashboard">
            Dashboard
          </a>
          <a className="hover:text-zinc-900 dark:hover:text-zinc-100 transition" href="#history">
            History
          </a>
          <a className="hover:text-zinc-900 dark:hover:text-zinc-100 transition" href="#api">
            API &amp; SDK
          </a>
          <a className="hover:text-zinc-900 dark:hover:text-zinc-100 transition" href="#compliance">
            Compliance
          </a>
        </nav>
        <div className="flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 rounded-full px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          On-device · zero egress
        </div>
      </div>
    </header>
  );
}
