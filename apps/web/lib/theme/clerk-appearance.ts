/**
 * Clerk's components inside the dashboard (the UserButton menu, the account portal, the pricing
 * table and its checkout drawer), drawn with the dashboard's tokens (globals.css). The tokens
 * are `light-dark()` pairs, so Clerk follows Light, Dark and System with no JavaScript: its
 * menus and drawers mount on <body>, and <html> carries the dashboard's color-scheme.
 * Sign-in and sign-up don't use this: they keep Clerk's default look (§13).
 */
export const DASHBOARD_CLERK_VARIABLES = {
  colorBackground: "var(--clerk-background)",
  colorInput: "var(--clerk-input)",
  colorInputForeground: "var(--fg)",
  colorNeutral: "var(--clerk-neutral)",
  colorForeground: "var(--fg)",
  colorMutedForeground: "var(--fg-muted)",
  colorPrimary: "var(--primary)",
  colorPrimaryForeground: "var(--primary-fg)",
  borderRadius: "var(--radius-control)",
  fontFamily: "inherit",
} as const;

export const DASHBOARD_CLERK_APPEARANCE = { variables: DASHBOARD_CLERK_VARIABLES };
