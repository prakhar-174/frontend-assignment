import { describe, expect, it } from "vitest";
import { readUrlState, sanitizeFiltersWithOptions } from "../urlState.js";

describe("urlState validation", () => {
  it("falls back to safe defaults for invalid state, summary, and status params", () => {
    const parsed = readUrlState("?state=hacked&summary=unknown&status=invalid");
    expect(parsed.dataState).toBe("normal");
    expect(parsed.filters.summary).toBeNull();
    expect(parsed.filters.status).toBe("");
  });

  it("accepts valid state, summary, status, client, owner, and q params", () => {
    const parsed = readUrlState(
      "?state=overloaded&summary=stuck&client=Bloom+Skincare&owner=MK&status=blocked&q=props"
    );
    expect(parsed).toEqual({
      dataState: "overloaded",
      filters: {
        summary: "stuck",
        client: "Bloom Skincare",
        owner: "MK",
        status: "blocked",
        q: "props",
      },
    });
  });

  it("strips control characters and caps query length at 120 characters", () => {
    const longInput = `hello\u0000world${"a".repeat(200)}`;
    const parsed = readUrlState(`?q=${encodeURIComponent(longInput)}`);
    expect(parsed.filters.q).toHaveLength(120);
    expect(parsed.filters.q.startsWith("helloworld")).toBe(true);
  });

  it("clears unknown client and owner values against loaded options", () => {
    const sanitized = sanitizeFiltersWithOptions(
      { summary: null, client: "Fake Corp", owner: "ZZ", status: "", q: "" },
      {
        clients: ["Sunrise Foods", "Bloom Skincare"],
        owners: [{ initials: "MK", name: "Mihir Kapoor" }],
      }
    );
    expect(sanitized.client).toBe("");
    expect(sanitized.owner).toBe("");
  });
});
