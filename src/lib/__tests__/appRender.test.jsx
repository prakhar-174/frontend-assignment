import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "../../App.jsx";
import { FilterBar } from "../../components/FilterBar.jsx";
import { SummaryStrip } from "../../components/SummaryStrip.jsx";
import { WorkGroup } from "../../components/WorkGroup.jsx";
import { WorkRow } from "../../components/WorkRow.jsx";
import {
  buildPeopleMap,
  getFilterOptions,
  getSummaryCounts,
  groupWorkItems,
} from "../workLogic.js";

const workData = JSON.parse(
  readFileSync(new URL("../../../public/data/work-items.json", import.meta.url), "utf8")
);
const directoryData = JSON.parse(
  readFileSync(new URL("../../../public/data/people-and-clients.json", import.meta.url), "utf8")
);

describe("React component render smoke test", () => {
  it("renders App loading state without throwing", () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain("All work");
    expect(html).toContain("Loading work items");
  });

  it("renders SummaryStrip, FilterBar, WorkGroup, and WorkRow with real data", () => {
    const { today, items } = workData;
    const peopleMap = buildPeopleMap(directoryData.people);
    const counts = getSummaryCounts(items, today);
    const options = getFilterOptions(items, directoryData.people);
    const groups = groupWorkItems(items, today);

    const html = renderToStaticMarkup(
      <>
        <SummaryStrip counts={counts} activeSummary={null} onToggleSummary={() => {}} />
        <FilterBar
          filters={{ summary: null, client: "", owner: "", status: "", q: "" }}
          options={options}
          visibleCount={items.length}
          totalCount={items.length}
          hasActiveFilters={false}
          onChangeFilter={() => {}}
          onClearAll={() => {}}
        />
        {groups.map((group) => (
          <WorkGroup
            key={group.key}
            groupKey={group.key}
            label={group.label}
            hint={group.hint}
            items={group.items}
            defaultExpanded={group.defaultExpanded}
            renderRow={(item) => (
              <WorkRow
                key={item.id}
                item={item}
                today={today}
                groupKey={group.key}
                peopleMap={peopleMap}
              />
            )}
          />
        ))}
      </>
    );

    expect(html).toContain("What is late?");
    expect(html).toContain("Location + props list for Bloom Men shoot");
    expect(html).toContain("4d late");
    expect(html).toContain("Bloom Skincare");
    expect(html).toContain("Mihir Kapoor");
    expect(html).toContain("Show all 19 (9 more)");
  });
});
