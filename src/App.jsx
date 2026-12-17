import { useEffect, useState } from "react";
import { FilterBar } from "./components/FilterBar";
import { StatusIcon } from "./components/StatusIcon";
import { SummaryStrip } from "./components/SummaryStrip";
import { WorkGroup } from "./components/WorkGroup";
import { WorkRow } from "./components/WorkRow";
import { useWorkData } from "./hooks/useWorkData";
import { EMPTY_FILTERS, readUrlState, sanitizeFiltersWithOptions, writeUrlState } from "./lib/urlState";
import {
  buildOverloadedItems,
  buildPeopleMap,
  filterWorkItems,
  formatFullDate,
  getFilterOptions,
  getSummaryCounts,
  groupWorkItems,
} from "./lib/workLogic";

const THEME_STORAGE_KEY = "workspace-theme";

const SUMMARY_LABELS = {
  late: "Late (open past due)",
  stuck: "Stuck (blocked or client review)",
  due_next: "Due today & next 7 days",
};

const DATASET_MODES = [
  { key: "normal", label: "Normal" },
  { key: "empty", label: "Empty" },
  { key: "overloaded", label: "5x" },
];

function getSavedTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function getSystemTheme() {
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function getInitialThemeState() {
  const saved = getSavedTheme();
  if (saved) return { theme: saved, hasOverride: true };
  const attr =
    typeof document !== "undefined" ? document.documentElement.getAttribute("data-theme") : null;
  return {
    theme: attr === "light" || attr === "dark" ? attr : getSystemTheme(),
    hasOverride: false,
  };
}

function App() {
  const { today, items, people, loading, error } = useWorkData();
  const [urlSnapshot] = useState(() => readUrlState());
  const [dataState, setDataState] = useState(urlSnapshot.dataState);
  const [filters, setFilters] = useState(urlSnapshot.filters);
  const [themeState, setThemeState] = useState(getInitialThemeState);

  const baseItems =
    dataState === "empty"
      ? []
      : dataState === "overloaded"
        ? buildOverloadedItems(items, 5)
        : items;

  const peopleMap = buildPeopleMap(people);
  const counts = getSummaryCounts(baseItems, today);
  const filterOptions = getFilterOptions(baseItems, people);
  const effectiveFilters =
    !loading && baseItems.length > 0
      ? sanitizeFiltersWithOptions(filters, filterOptions)
      : filters;
  const visibleItems = filterWorkItems(baseItems, effectiveFilters, today, peopleMap);
  const groups = groupWorkItems(visibleItems, today).filter((group) => group.items.length > 0);

  const hasActiveFilters = Boolean(
    effectiveFilters.summary ||
      effectiveFilters.client ||
      effectiveFilters.owner ||
      effectiveFilters.status ||
      effectiveFilters.q.trim()
  );
  const nextTheme = themeState.theme === "dark" ? "light" : "dark";

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", themeState.theme);
  }, [themeState.theme]);

  useEffect(() => {
    if (themeState.hasOverride || !window.matchMedia) return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function handleChange(event) {
      setThemeState({ theme: event.matches ? "dark" : "light", hasOverride: false });
    }
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [themeState.hasOverride]);

  useEffect(() => {
    writeUrlState({ dataState, filters: effectiveFilters });
  }, [dataState, effectiveFilters]);

  useEffect(() => {
    function handlePopState() {
      const next = readUrlState();
      setDataState(next.dataState);
      setFilters(next.filters);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function handleToggleTheme() {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
    setThemeState({ theme: nextTheme, hasOverride: true });
  }

  function handleChangeFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleClearAll() {
    setFilters(EMPTY_FILTERS);
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-title-wrap">
          <p className="eyebrow">Workspace · Production</p>
          <div className="title-row">
            <h1 className="page-title">All work</h1>
            {today && (
              <span
                className="today-pill"
                aria-label={`Current reference date ${formatFullDate(today)}`}
              >
                Today: {formatFullDate(today)}
              </span>
            )}
            {!loading && !error && (
              <span className="today-pill" aria-label={`${counts.open} open and ${counts.done} done jobs`}>
                {counts.open} open · {counts.done} done
              </span>
            )}
          </div>
        </div>

        <div className="top-bar-actions">
          <div className="state-switch" role="group" aria-label="Dataset state">
            {DATASET_MODES.map((mode) => (
              <button
                key={mode.key}
                type="button"
                className="state-switch-btn"
                aria-pressed={dataState === mode.key}
                onClick={() => setDataState(mode.key)}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="theme-toggle"
            aria-label={`Switch to ${nextTheme} theme`}
            aria-pressed={themeState.theme === "dark"}
            onClick={handleToggleTheme}
          >
            <StatusIcon name={themeState.theme === "dark" ? "sun" : "moon"} />
            <span>{themeState.theme === "dark" ? "Light" : "Dark"}</span>
          </button>
        </div>
      </header>

      <main>
        {loading && (
          <div className="state-panel" role="status">
            Loading work items…
          </div>
        )}

        {!loading && error && (
          <div className="state-panel is-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <SummaryStrip
              counts={counts}
              activeSummary={effectiveFilters.summary}
              onToggleSummary={(nextSummary) => handleChangeFilter("summary", nextSummary)}
            />

            {baseItems.length === 0 ? (
              <section className="state-panel" aria-live="polite">
                <h2 className="state-panel-title">No work items in this workspace</h2>
                <p className="state-panel-body">
                  The queue is currently empty — there are zero deliverables scheduled. Switch back
                  to Normal (50) or 5x (250) to review studio work.
                </p>
                <button
                  type="button"
                  className="state-panel-action"
                  onClick={() => setDataState("normal")}
                >
                  Load normal dataset (50)
                </button>
              </section>
            ) : (
              <>
                <FilterBar
                  filters={effectiveFilters}
                  options={filterOptions}
                  visibleCount={visibleItems.length}
                  totalCount={baseItems.length}
                  hasActiveFilters={hasActiveFilters}
                  onChangeFilter={handleChangeFilter}
                  onClearAll={handleClearAll}
                />

                {effectiveFilters.summary && (
                  <div className="active-filter-bar" role="status">
                    <span>
                      Summary filter: <strong>{SUMMARY_LABELS[effectiveFilters.summary]}</strong>
                    </span>
                    <button
                      type="button"
                      className="clear-filter-btn"
                      onClick={() => handleChangeFilter("summary", null)}
                    >
                      Clear summary
                    </button>
                  </div>
                )}

                {visibleItems.length === 0 ? (
                  <section className="state-panel" aria-live="polite">
                    <h2 className="state-panel-title">No jobs match your filters</h2>
                    <p className="state-panel-body">
                      0 of {baseItems.length} jobs match the current summary, dropdown, or search
                      filters. Try broadening or clearing your filters.
                    </p>
                    <button
                      type="button"
                      className="state-panel-action"
                      onClick={handleClearAll}
                    >
                      Clear all filters
                    </button>
                  </section>
                ) : (
                  <div className="groups-stack">
                    {groups.map((group) => (
                      <WorkGroup
                        key={`${group.key}-${dataState}`}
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
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
