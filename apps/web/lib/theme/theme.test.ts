import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, THEMES, parseTheme, serializeThemeCookie, themeClass } from "./theme";

describe("parseTheme", () => {
  it("reads each theme", () => {
    for (const theme of THEMES) expect(parseTheme(theme)).toBe(theme);
  });

  it("falls back to light for a missing or unknown value", () => {
    expect(DEFAULT_THEME).toBe("light");
    for (const value of [undefined, null, "", "Dark", "blue", " dark", "system;", "light dark"]) {
      expect(parseTheme(value)).toBe("light");
    }
  });
});

describe("serializeThemeCookie", () => {
  it("writes the dashboard cookie for about a year, SameSite=Lax, readable by the client", () => {
    expect(serializeThemeCookie("dark")).toBe("askwell-theme=dark; Path=/dashboard; Max-Age=31536000; SameSite=Lax");
    expect(serializeThemeCookie("dark")).not.toMatch(/HttpOnly/i);
  });

  it("adds Secure on https", () => {
    expect(serializeThemeCookie("system", { secure: true })).toBe(
      "askwell-theme=system; Path=/dashboard; Max-Age=31536000; SameSite=Lax; Secure",
    );
  });

  it("never writes an unknown value", () => {
    expect(serializeThemeCookie("x; Path=/" as never)).toMatch(/^askwell-theme=light; /);
  });

  it("round-trips through parseTheme", () => {
    for (const theme of THEMES) {
      const value = serializeThemeCookie(theme).split(";")[0]!.split("=")[1];
      expect(parseTheme(value)).toBe(theme);
    }
  });
});

describe("themeClass", () => {
  it("is none for light, the landing's dark class for dark, and the OS class for system", () => {
    expect(themeClass("light")).toBeUndefined();
    expect(themeClass("dark")).toBe("theme-dark");
    expect(themeClass("system")).toBe("theme-system");
  });
});
