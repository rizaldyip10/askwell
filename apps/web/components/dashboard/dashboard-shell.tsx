"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { APP_NAME, type Plan } from "@askwell/shared";
import { PlanBadge } from "../billing/plan-badge";
import { Logo } from "../landing/logo";
import { cn } from "../ui/cn";
import { projectIdFromPath } from "../../lib/auth/routes";
import { NAV_ITEMS, activeNavHref, projectNavItems, type NavItem } from "./nav-items";
import { TAP_HEIGHT, TAP_MIN, TAP_SIZE } from "../ui/tap-target";
import { DEFAULT_THEME, serializeThemeCookie, themeClass, type Theme } from "../../lib/theme/theme";
import { ThemeMenu, ThemeSegmented } from "./theme-selector";

// Clerk's avatar stays 28 px; its trigger gets a 44 px hit area on phones and touch screens.
// `!` because Clerk's own styles are unlayered and would beat Tailwind's layered utilities.
const USER_BUTTON_APPEARANCE = {
  elements: { userButtonTrigger: "justify-center rounded-pill max-sm:size-11! any-pointer-coarse:size-11!" },
};

function Brand() {
  return (
    <Link href="/dashboard" className={cn("flex items-center gap-2 font-semibold tracking-tight", TAP_MIN)}>
      <Logo />
      <span>{APP_NAME}</span>
    </Link>
  );
}

function NavLinks({ items, onNavigate }: { items: readonly NavItem[]; onNavigate?: () => void }) {
  const active = activeNavHref(usePathname(), items);
  return (
    <ul className="flex flex-col gap-1">
      {items.map((item) => {
        const isActive = item.href === active;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-10 items-center rounded-control px-3 text-sm font-medium transition-colors",
                TAP_HEIGHT,
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
                isActive ? "bg-primary text-primary-fg" : "text-fg-muted hover:bg-glass-strong hover:text-fg",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Account nav, plus the project's sections when the path is inside a project. */
function DashboardNav({ onNavigate }: { onNavigate?: () => void }) {
  const projectId = projectIdFromPath(usePathname());
  const headingId = useId();
  return (
    <div className="flex flex-col gap-6">
      <NavLinks items={NAV_ITEMS} onNavigate={onNavigate} />
      {projectId ? (
        // The shell only knows the path. The project 404 page renders a `data-project-missing` marker, and
        // this CSS hides the section in the server HTML, before any JavaScript runs.
        <section aria-labelledby={headingId} className="[body:has([data-project-missing])_&]:hidden">
          <h2 id={headingId} className="mb-2 px-3 text-xs font-medium tracking-wide text-fg-subtle uppercase">
            Project
          </h2>
          <NavLinks items={projectNavItems(projectId)} onNavigate={onNavigate} />
        </section>
      ) : null}
    </div>
  );
}

/** Saves the theme for the next visit. The layout reads it on the server. */
function saveTheme(theme: Theme) {
  document.cookie = serializeThemeCookie(theme, { secure: window.location.protocol === "https:" });
}

type ShellProps = {
  children: ReactNode;
  /** Free/Pro badge next to the profile button (read on the server); null hides it. */
  plan?: Plan | null;
  /** The theme from the cookie, read on the server, so the first paint is right. */
  theme?: Theme;
};

/**
 * Dashboard frame: a glass sidebar from 768px up; below that, a top bar
 * with a menu button that opens the same nav. The root carries the theme class (globals.css);
 * the theme selector sits next to the profile button and plan badge, and switches it at once.
 */
export function DashboardShell({ children, plan = null, theme: initialTheme = DEFAULT_THEME }: ShellProps) {
  const [theme, setTheme] = useState(initialTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState(pathname);

  // Close the mobile menu after any navigation (links, back/forward).
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  const changeTheme = (next: Theme) => {
    setTheme(next);
    saveTheme(next);
  };

  return (
    <div className={cn("min-h-dvh bg-canvas text-fg md:flex", themeClass(theme))}>
      {/* Sidebar (≥768px) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 p-3 md:block">
        <div className="flex h-full flex-col rounded-panel border border-glass-line bg-glass p-4 shadow-glass backdrop-blur-glass">
          <Brand />
          <nav aria-label="Dashboard" className="mt-8 flex-1">
            <DashboardNav />
          </nav>
          <div className="flex flex-wrap items-center gap-3 border-t border-glass-line pt-4">
            <UserButton appearance={USER_BUTTON_APPEARANCE} />
            {plan ? <PlanBadge plan={plan} /> : null}
            <ThemeSegmented theme={theme} onChange={changeTheme} className="ml-auto" />
          </div>
        </div>
      </aside>

      {/* Top bar (<768px) */}
      <header className="sticky top-0 z-40 border-b border-glass-line bg-glass-strong backdrop-blur-glass md:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <Brand />
          <div className="flex items-center gap-2">
            {plan ? <PlanBadge plan={plan} /> : null}
            <ThemeMenu theme={theme} onChange={changeTheme} />
            <UserButton appearance={USER_BUTTON_APPEARANCE} />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((o) => !o)}
              className={cn(
                "inline-flex size-10 items-center justify-center rounded-control text-fg-muted hover:bg-glass hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
                TAP_SIZE,
              )}
            >
              <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
        <nav id={menuId} aria-label="Dashboard" hidden={!menuOpen} className="border-t border-glass-line px-4 py-3">
          <DashboardNav onNavigate={() => setMenuOpen(false)} />
        </nav>
      </header>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-10">{children}</main>
    </div>
  );
}
