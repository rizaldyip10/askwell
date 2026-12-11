import { describe, expect, it } from "vitest";
import robots from "./robots";

describe("robots", () => {
  const result = robots();
  const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

  it("has one rule for every crawler", () => {
    expect(rules).toHaveLength(1);
    expect(rules[0]?.userAgent).toBe("*");
  });

  it("allows the landing page", () => {
    expect(rules[0]?.allow).toBe("/");
  });

  it("disallows owner, API, widget, auth and relay paths", () => {
    expect(rules[0]?.disallow).toEqual(["/dashboard", "/api", "/embed", "/sign-in", "/sign-up", "/relay"]);
  });

  it("leaves out sitemap and host", () => {
    expect(result.sitemap).toBeUndefined();
    expect(result.host).toBeUndefined();
  });
});
