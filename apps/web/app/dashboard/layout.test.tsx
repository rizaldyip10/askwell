import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

let cookie: string | undefined;
const providerProps = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (name === "askwell-theme" && cookie !== undefined ? { value: cookie } : undefined) }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("@clerk/nextjs", () => ({
  ClerkProvider: ({ children, ...props }: { children: ReactNode }) => {
    providerProps(props);
    return <>{children}</>;
  },
  UserButton: () => null,
}));
vi.mock("@clerk/nextjs/server", () => ({ auth: { protect: async () => ({ userId: "user_1" }) } }));
vi.mock("../../components/analytics/posthog-identify", () => ({ PostHogIdentify: () => null }));
vi.mock("../../lib/accounts/current-account", () => ({ ensureSignedInAccount: async () => "ready" }));
vi.mock("../../lib/projects/create-project", () => ({ readOwnerPlan: async () => "free" }));
vi.mock("../../lib/supabase/owner", () => ({ createOwnerClient: () => ({}) }));

const { default: DashboardLayout } = await import("./layout");

const rootTag = async (value: string | undefined) => {
  cookie = value;
  const html = renderToStaticMarkup(await DashboardLayout({ children: <p>page</p> }));
  return html.slice(0, html.indexOf(">") + 1);
};

beforeEach(() => providerProps.mockClear());

describe("DashboardLayout theme", () => {
  it("renders the class for each cookie value in the server HTML", async () => {
    expect(await rootTag("dark")).toContain('class="min-h-dvh bg-canvas text-fg md:flex theme-dark"');
    expect(await rootTag("system")).toContain("theme-system");
    expect(await rootTag("light")).not.toMatch(/theme-/);
  });

  it("renders Light for a missing or invalid cookie", async () => {
    expect(await rootTag(undefined)).not.toMatch(/theme-/);
    expect(await rootTag("purple")).not.toMatch(/theme-/);
  });

  it("gives Clerk the dashboard's token-based appearance", async () => {
    await rootTag("dark");
    const { appearance } = providerProps.mock.calls[0]![0] as { appearance: { variables: Record<string, string> } };
    expect(appearance.variables.colorBackground).toBe("var(--clerk-background)");
    expect(appearance.variables.colorForeground).toBe("var(--fg)");
  });
});
