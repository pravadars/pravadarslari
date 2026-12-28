import { Link, useRouterState } from "@tanstack/react-router";
import {
  AlertCircle,
  BookOpen,
  ClipboardCheck,
  FileText,
  Gamepad2,
  Home,
  Layers,
  Moon,
  ShieldCheck,
  Signpost,
  Sun,
} from "lucide-react";
import type { ReactNode } from "react";

import { useMistakes } from "@/lib/mistakes";
import { useTheme } from "@/lib/theme";

const DESKTOP_NAV = [
  { to: "/", label: "Bosh sahifa", icon: Home },
  { to: "/biletlar", label: "Biletlar", icon: FileText },
  { to: "/real-imtihon", label: "Real imtihon", icon: ShieldCheck },
  { to: "/xatolar", label: "Xatolar", icon: AlertCircle },
  { to: "/belgilar", label: "Belgilar", icon: Signpost },
  { to: "/trenajor", label: "Trenajor", icon: Gamepad2 },
  { to: "/organish", label: "O‘rganish", icon: BookOpen },
  { to: "/kartochka", label: "Kartochkalar", icon: Layers },
  { to: "/test", label: "Test", icon: ClipboardCheck },
] as const;

const MOBILE_NAV = [
  { to: "/", short: "Asosiy", icon: Home },
  { to: "/biletlar", short: "Biletlar", icon: FileText },
  { to: "/real-imtihon", short: "Imtihon", icon: ShieldCheck },
  { to: "/belgilar", short: "Belgilar", icon: Signpost },
  { to: "/trenajor", short: "Trenajor", icon: Gamepad2 },
] as const;

export function BrandMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <rect x="15" y="15" width="34" height="34" rx="5" transform="rotate(45 32 32)" className="fill-tile" />
      <rect x="20.5" y="20.5" width="23" height="23" rx="3" transform="rotate(45 32 32)" className="fill-signal" />
    </svg>
  );
}

function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Yorug‘ rejimga o‘tish" : "Qorong‘u rejimga o‘tish"}
      title={isDark ? "Yorug‘ rejim" : "Qorong‘u rejim"}
      className="btn-press inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground hover:border-primary hover:bg-secondary/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <Moon className="size-4 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-4 text-signal dark:block" aria-hidden="true" />
    </button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  const { count: mistakesCount } = useMistakes();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {isLoading ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden bg-transparent"
        >
          <div className="animate-nav-progress h-full w-2/5 rounded-r-full bg-signal" />
        </div>
      ) : null}

      <header className="sticky top-0 z-30 border-b border-border bg-background/96 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-4 lg:h-16 lg:max-w-6xl lg:gap-3 lg:px-6 xl:px-8">
          <Link to="/" className="btn-press flex min-w-0 shrink-0 items-center gap-2.5">
            <BrandMark className="size-8 shrink-0" />
            <span className="truncate font-display text-lg font-extrabold tracking-tight whitespace-nowrap">
              Prava Dars
            </span>
          </Link>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/xatolar"
              activeOptions={{ exact: true, includeSearch: false }}
              className="btn-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-bold whitespace-nowrap text-foreground hover:border-primary"
              activeProps={{
                className: "border-primary bg-primary text-primary-foreground",
              }}
            >
              <AlertCircle className="size-4" aria-hidden="true" />
              <span>Xatolar</span>
              {mistakesCount > 0 ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-extrabold text-destructive-foreground tabular-nums">
                  {mistakesCount}
                </span>
              ) : null}
            </Link>
            <ThemeToggleButton />
          </div>

          <nav aria-label="Asosiy menyu" className="hidden min-w-0 items-center gap-0.5 lg:flex">
            {DESKTOP_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: true, includeSearch: false }}
                className="btn-press inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-[13px] font-semibold whitespace-nowrap text-muted-foreground hover:bg-secondary/70 hover:text-foreground xl:px-2.5 xl:text-sm"
                activeProps={{
                  className:
                    "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                }}
              >
                <span>{n.label}</span>
                {n.to === "/xatolar" && mistakesCount > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-extrabold text-destructive-foreground tabular-nums">
                    {mistakesCount}
                  </span>
                ) : null}
              </Link>
            ))}
            <span className="ml-1.5 inline-flex shrink-0 items-center border-l border-border pl-2">
              <ThemeToggleButton />
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-28 lg:max-w-6xl lg:px-8 lg:pt-8 lg:pb-12">
        <div key={pathname} className="animate-page-enter">
          {children}
        </div>
      </main>

      <footer className="hidden border-t border-border/70 bg-background lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-8 py-5 text-xs text-muted-foreground">
          <span>Prava Dars · YHQ yo‘l belgilari va imtihonga tayyorgarlik</span>
          <div className="flex items-center gap-4">
            <Link to="/biletlar" className="transition-colors hover:text-foreground">
              Biletlar
            </Link>
            <Link to="/real-imtihon" className="transition-colors hover:text-foreground">
              Real imtihon
            </Link>
            <Link to="/xatolar" className="transition-colors hover:text-foreground">
              Xatolar{mistakesCount > 0 ? ` (${mistakesCount})` : ""}
            </Link>
            <Link to="/belgilar" className="transition-colors hover:text-foreground">
              Belgilar
            </Link>
            <Link to="/trenajor" className="transition-colors hover:text-foreground">
              Trenajor
            </Link>
            <Link to="/organish" className="transition-colors hover:text-foreground">
              O‘rganish
            </Link>
            <Link to="/kartochka" className="transition-colors hover:text-foreground">
              Kartochkalar
            </Link>
            <Link to="/test" className="transition-colors hover:text-foreground">
              Test
            </Link>
          </div>
        </div>
      </footer>

      <nav
        aria-label="Pastki menyu"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/96 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
      >
        <div className="mx-auto grid max-w-3xl grid-cols-5 px-1">
          {MOBILE_NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: true, includeSearch: false }}
              className="btn-press group flex min-w-0 flex-col items-center gap-1 py-2 text-[11px] font-semibold text-muted-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              <span className="flex h-8 w-12 items-center justify-center rounded-full transition-colors duration-150 group-data-[status=active]:bg-signal group-data-[status=active]:text-signal-foreground">
                <n.icon className="size-5" />
              </span>
              <span className="w-full truncate text-center">{n.short}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
