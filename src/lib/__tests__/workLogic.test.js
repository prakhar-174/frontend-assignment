import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  buildOverloadedItems,
  buildPeopleMap,
  filterWorkItems,
  formatRelativeDue,
  getSummaryCounts,
  groupWorkItems,
  isDueToday,
  isOverdue,
  sortWorkItems,
} from "../workLogic.js";

const workData = JSON.parse(
  readFileSync(new URL("../../../public/data/work-items.json", import.meta.url), "utf8")
);
const directoryData = JSON.parse(
  readFileSync(new URL("../../../public/data/people-and-clients.json", import.meta.url), "utf8")
);

describe("workLogic against real dataset", () => {
  const { today, items } = workData;
  const peopleMap = buildPeopleMap(directoryData.people);

  it("computes exact studio counts matching the JSON", () => {
    const counts = getSummaryCounts(items, today);

    expect(counts.open).toBe(41);
    expect(counts.done).toBe(9);
    expect(counts.late).toBe(10);
    expect(counts.dueToday).toBe(5);
    expect(counts.blocked).toBe(4);
    expect(counts.clientReview).toBe(8);
    expect(counts.stuck).toBe(12);
    expect(counts.dueTodayAndNext).toBe(18);
  });

  it("assigns every job to exactly one urgency group in first-match order", () => {
    const groups = groupWorkItems(items, today);
    const countsByKey = Object.fromEntries(groups.map((g) => [g.key, g.items.length]));

    expect(countsByKey).toEqual({
      overdue: 10,
      blocked: 3,
      due_today: 5,
      client_review: 4,
      upcoming: 19,
      done: 9,
    });

    const allGroupedIds = groups.flatMap((g) => g.items.map((item) => item.id));
    expect(allGroupedIds).toHaveLength(50);
    expect(new Set(allGroupedIds).size).toBe(50);

    // WRD-128 is blocked AND overdue -> belongs only in Overdue while keeping blocked status
    const overdueIds = new Set(groups.find((g) => g.key === "overdue").items.map((i) => i.id));
    expect(overdueIds.has("WRD-128")).toBe(true);
    expect(overdueIds.has("WRD-104")).toBe(true);
  });

  it("treats done items as never overdue or due today", () => {
    const doneToday = { id: "WRD-138", status: "done", due: today };
    const donePast = { id: "WRD-999", status: "done", due: "2026-11-16" };

    expect(isOverdue(doneToday, today)).toBe(false);
    expect(isOverdue(donePast, today)).toBe(false);
    expect(isDueToday(doneToday, today)).toBe(false);
  });

  it("sorts by due date ascending, then priority (urgent before high/normal/low)", () => {
    const sample = [
      { id: "A", due: "2026-11-22", priority: "low", status: "todo" },
      { id: "B", due: "2026-11-20", priority: "normal", status: "todo" },
      { id: "C", due: "2026-11-22", priority: "urgent", status: "todo" },
      { id: "D", due: "2026-11-22", priority: "high", status: "todo" },
    ];

    expect(sortWorkItems(sample).map((i) => i.id)).toEqual(["B", "C", "D", "A"]);
  });

  it("generates 5x (250) items with unique IDs", () => {
    const overloaded = buildOverloadedItems(items, 5);
    expect(overloaded).toHaveLength(250);
    expect(new Set(overloaded.map((i) => i.id)).size).toBe(250);
  });

  it("supports combinable filters and full-name owner search", () => {
    const stuckBloomMk = filterWorkItems(
      items,
      { summary: "stuck", client: "Bloom Skincare", owner: "MK", status: "", q: "Shoot" },
      today,
      peopleMap
    );
    expect(stuckBloomMk.map((i) => i.id)).toEqual(["WRD-128"]);

    const byFullName = filterWorkItems(
      items,
      { summary: null, client: "", owner: "", status: "", q: "Sana Dutt" },
      today,
      peopleMap
    );
    expect(byFullName).toHaveLength(13);
  });

  it("formats relative due labels deterministically from today", () => {
    expect(formatRelativeDue("2026-11-16", today)).toBe("4d late");
    expect(formatRelativeDue("2026-11-20", today)).toBe("Today");
    expect(formatRelativeDue("2026-11-21", today)).toBe("Tomorrow");
    expect(formatRelativeDue("2026-11-23", today)).toBe("In 3d");
  });
});
