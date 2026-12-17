import { useId, useState } from "react";
import { INITIAL_GROUP_LIMIT } from "../lib/workLogic";
import { StatusIcon } from "./StatusIcon";

/**
 * Collapsible urgency group container, designed separately from WorkRow.
 * Truncates long groups to the first rows with a "Show all" toggle for 5x density.
 */
export function WorkGroup({
  groupKey,
  label,
  hint,
  items,
  defaultExpanded,
  limit = INITIAL_GROUP_LIMIT,
  renderRow,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [showAll, setShowAll] = useState(false);
  const listId = useId();
  const headingId = `${listId}-heading`;

  const hasOverflow = items.length > limit;
  const displayedItems = hasOverflow && !showAll ? items.slice(0, limit) : items;

  return (
    <section
      className={`work-group is-${groupKey}${expanded ? "" : " is-collapsed"}`}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} className="work-group-heading">
        <button
          type="button"
          className="work-group-header"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <span className="work-group-title-wrap">
            <span className="work-group-chevron">
              <StatusIcon name={expanded ? "chevron-down" : "chevron-right"} />
            </span>
            <span className="work-group-title">{label}</span>
            <span className="work-group-count">{items.length}</span>
            <span className="work-group-hint">{hint}</span>
          </span>
        </button>
      </h2>

      {expanded && (
        <>
          <ul id={listId} className="work-group-list">
            {displayedItems.map((item) => renderRow(item))}
          </ul>

          {hasOverflow && (
            <div className="work-group-footer">
              <button
                type="button"
                className="work-group-more-btn"
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll
                  ? `Show first ${limit}`
                  : `Show all ${items.length} (${items.length - limit} more)`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
