/**
 * The dashboard theme (project.md §13): Light (default), Dark, or System (follows the OS through
 * `prefers-color-scheme`). Saved only in a browser cookie, read by the dashboard layout on the
 * server so the first paint is right.
 */
export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "light";
export const THEME_COOKIE = "askwell-theme";
/** Only the dashboard reads it. */
export const THEME_COOKIE_PATH = "/dashboard";
/** About a year. */
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const THEME_LABEL: Record<Theme, string> = { light: "Light", dark: "Dark", system: "System" };

/** A cookie value to a theme. Missing or anything unknown is Light. */
export function parseTheme(value: string | null | undefined): Theme {
  return THEMES.find((theme) => theme === value) ?? DEFAULT_THEME;
}

/**
 * The `document.cookie` string that saves a theme. Not httpOnly: the selector sets it in the
 * browser. `secure` adds `Secure` (on https).
 */
export function serializeThemeCookie(theme: Theme, { secure = false }: { secure?: boolean } = {}): string {
  const parts = [
    `${THEME_COOKIE}=${parseTheme(theme)}`,
    `Path=${THEME_COOKIE_PATH}`,
    `Max-Age=${THEME_COOKIE_MAX_AGE}`,
    "SameSite=Lax",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

/**
 * The class on the dashboard root (see globals.css). Light has none: it's the default tokens.
 * Dark reuses the landing page's `.theme-dark`; System switches with the OS, with no JavaScript.
 */
export function themeClass(theme: Theme): string | undefined {
  if (theme === "dark") return "theme-dark";
  if (theme === "system") return "theme-system";
  return undefined;
}
