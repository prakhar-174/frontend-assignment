import { useId, useState } from "react";
import { STATUS_LABELS } from "../lib/workLogic";
import { StatusIcon } from "./StatusIcon";

/**
 * Combinable search, client, owner, and status filter bar with clear-all and result count.
 * Collapses into a toggleable panel on mobile (<= 600px) to keep triage above the fold.
 */
export function FilterBar({
  filters,
  options,
  visibleCount,
  totalCount,
  hasActiveFilters,
  onChangeFilter,
  onClearAll,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const controlsId = useId();

  const panelFilterCount = [
    Boolean(filters.q.trim()),
    Boolean(filters.client),
    Boolean(filters.owner),
    Boolean(filters.status),
  ].filter(Boolean).length;

  return (
    <section className="filter-bar" aria-label="Filter work items">
      <div className="filter-mobile-header">
        <button
          type="button"
          className="filter-toggle-btn"
          aria-expanded={mobileOpen}
          aria-controls={controlsId}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <StatusIcon name={mobileOpen ? "chevron-down" : "chevron-right"} />
          <span>Filters</span>
          {panelFilterCount > 0 && (
            <span className="filter-badge" aria-label={`${panelFilterCount} active`}>
              {panelFilterCount}
            </span>
          )}
        </button>

        <div className="filter-mobile-meta">
          <span className="result-count">
            <strong>{visibleCount}</strong> / {totalCount}
          </span>
          {hasActiveFilters && (
            <button type="button" className="clear-filter-btn" onClick={onClearAll}>
              Clear all
            </button>
          )}
        </div>
      </div>

      <div
        id={controlsId}
        className={`filter-panel-body${mobileOpen ? " is-open" : ""}`}
      >
        <div className="filter-controls">
          <div className="filter-field filter-search">
            <label htmlFor="filter-search" className="sr-only">
              Search jobs
            </label>
            <input
              id="filter-search"
              type="search"
              className="filter-input"
              placeholder="Search title, brand, type, ID, owner…"
              value={filters.q}
              onChange={(event) => onChangeFilter("q", event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="filter-client" className="sr-only">
              Client
            </label>
            <select
              id="filter-client"
              className="filter-select"
              value={filters.client}
              onChange={(event) => onChangeFilter("client", event.target.value)}
            >
              <option value="">All clients</option>
              {options.clients.map((client) => (
                <option key={client} value={client}>
                  {client}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-owner" className="sr-only">
              Owner
            </label>
            <select
              id="filter-owner"
              className="filter-select"
              value={filters.owner}
              onChange={(event) => onChangeFilter("owner", event.target.value)}
            >
              <option value="">All owners</option>
              {options.owners.map((person) => (
                <option key={person.initials} value={person.initials}>
                  {person.initials} — {person.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-status" className="sr-only">
              Status
            </label>
            <select
              id="filter-status"
              className="filter-select"
              value={filters.status}
              onChange={(event) => onChangeFilter("status", event.target.value)}
            >
              <option value="">All statuses</option>
              {options.statuses.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-meta">
          <span className="result-count" role="status" aria-live="polite">
            Showing <strong>{visibleCount}</strong> of <strong>{totalCount}</strong>{" "}
            {totalCount === 1 ? "job" : "jobs"}
          </span>
          {hasActiveFilters && (
            <button type="button" className="clear-filter-btn" onClick={onClearAll}>
              Clear all
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
