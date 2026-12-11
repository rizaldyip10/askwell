// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardShell } from "./dashboard-shell";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("@clerk/nextjs", () => ({ UserButton: () => null }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  // Clear the cookie (path matches jsdom's default document path).
  document.cookie = "askwell-theme=; Max-Age=0; Path=/dashboard";
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const shellRoot = () => container.firstElementChild as HTMLElement;
const sidebarRadio = (label: string) =>
  [...container.querySelectorAll<HTMLInputElement>("aside input[type=radio]")].find(
    (input) => input.closest("label")?.textContent === label,
  )!;

describe("theme selector", () => {
  it("offers Light, Dark and System under a Theme label, in the sidebar and the mobile top bar", () => {
    act(() => root.render(<DashboardShell>{null}</DashboardShell>));
    const legends = [...container.querySelectorAll("legend")].map((legend) => legend.textContent);
    expect(legends).toEqual(["Theme", "Theme"]);
    const sidebar = [...container.querySelectorAll("aside label")].map((label) => label.textContent);
    expect(sidebar).toEqual(["Light", "Dark", "System"]);
    expect(container.querySelector("header button[aria-controls]")?.textContent).toBe("Theme: Light");
  });

  it("switches the class at once and saves the cookie", () => {
    const set = vi.spyOn(document, "cookie", "set");
    act(() => root.render(<DashboardShell>{null}</DashboardShell>));
    expect(shellRoot().classList.contains("theme-dark")).toBe(false);
    expect(sidebarRadio("Light").checked).toBe(true);

    act(() => sidebarRadio("Dark").click());
    expect(shellRoot().classList.contains("theme-dark")).toBe(true);
    expect(sidebarRadio("Dark").checked).toBe(true);
    expect(set).toHaveBeenLastCalledWith("askwell-theme=dark; Path=/dashboard; Max-Age=31536000; SameSite=Lax");

    act(() => sidebarRadio("System").click());
    expect(shellRoot().classList.contains("theme-dark")).toBe(false);
    expect(shellRoot().classList.contains("theme-system")).toBe(true);
    expect(set).toHaveBeenLastCalledWith("askwell-theme=system; Path=/dashboard; Max-Age=31536000; SameSite=Lax");

    act(() => sidebarRadio("Light").click());
    expect(shellRoot().className).not.toMatch(/theme-/);
    expect(set).toHaveBeenLastCalledWith("askwell-theme=light; Path=/dashboard; Max-Age=31536000; SameSite=Lax");
    set.mockRestore();
  });

  it("opens the mobile menu, applies a choice, and closes on Escape", () => {
    act(() => root.render(<DashboardShell theme="dark">{null}</DashboardShell>));
    const button = container.querySelector<HTMLButtonElement>("header button[aria-controls]")!;
    const panel = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(panel.hidden).toBe(true);
    act(() => button.click());
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);

    const light = [...panel.querySelectorAll<HTMLInputElement>("input[type=radio]")].find(
      (input) => input.value === "light",
    )!;
    act(() => light.click());
    expect(shellRoot().className).not.toMatch(/theme-/);
    expect(button.textContent).toBe("Theme: Light");

    act(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
    expect(panel.hidden).toBe(true);
  });
});
