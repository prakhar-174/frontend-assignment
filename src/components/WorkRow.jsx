import { useId, useState } from "react";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  formatDue,
  formatFullDate,
  formatRelativeDue,
  isDone,
  isDueToday,
  isOverdue,
} from "../lib/workLogic";
import { StatusIcon } from "./StatusIcon";

function OwnerChip({ initials, person }) {
  const fullName = person ? person.name : initials;
  const role = person ? person.role : null;
  const label = role ? `${fullName} — ${role}` : fullName;

  return (
    <span className="owner-chip" tabIndex={0} aria-label={label}>
      {initials}
      <span className="owner-tooltip" role="tooltip">
        <span>{fullName}</span>
        {role && <span className="owner-tooltip-role">{role}</span>}
      </span>
    </span>
  );
}

/**
 * Dense scannable work-item row with multi-modal status/urgency badges,
 * hover/focus owner resolution, and keyboard-accessible inline details.
 */
export function WorkRow({ item, today, groupKey, peopleMap }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();

  const done = isDone(item);
  const overdue = isOverdue(item, today);
  const dueToday = isDueToday(item, today);
  const showLateBadge = overdue && groupKey !== "overdue";
  const showTodayBadge = dueToday && groupKey !== "due_today";

  const rowClasses = [
    "work-row",
    overdue ? "is-overdue" : "",
    dueToday ? "is-due-today" : "",
    done ? "is-done" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const resolvedOwners = item.owners.map((initials) => {
    const person = peopleMap.get(initials);
    return person ? `${person.name} (${person.role})` : initials;
  });

  return (
    <li className={rowClasses}>
      <div className="work-row-bar">
        <button
          type="button"
          className="work-row-trigger"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((prev) => !prev)}
        >
          <span className="work-row-badges">
            <span className={`status-pill is-${item.status}`}>
              <StatusIcon name={item.status} />
              {STATUS_LABELS[item.status] ?? item.status}
            </span>
            {showLateBadge && (
              <span className="condition-pill">
                <StatusIcon name="overdue" />
                {formatRelativeDue(item.due, today)}
              </span>
            )}
            {showTodayBadge && (
              <span className="condition-pill is-today">Due today</span>
            )}
          </span>

          <span className="work-row-main">
            <span className="work-row-title-line">
              <span className="work-row-title">{item.title}</span>
            </span>
            <span className="work-row-meta">
              {item.client} · {item.brand} · {item.type}
            </span>
          </span>

          <span className="work-row-priority">
            {item.priority === "urgent" || item.priority === "high" ? (
              <span className={`priority-pill is-${item.priority}`}>
                {PRIORITY_LABELS[item.priority]}
              </span>
            ) : (
              <span className="priority-quiet">
                {PRIORITY_LABELS[item.priority] ?? item.priority}
              </span>
            )}
          </span>
        </button>

        <div className="work-row-owners">
          {item.owners.map((initials) => (
            <OwnerChip
              key={initials}
              initials={initials}
              person={peopleMap.get(initials)}
            />
          ))}
        </div>

        <div className="work-row-due">
          <span className="due-relative">
            {done ? "Done" : formatRelativeDue(item.due, today)}
          </span>
          <span className="due-date">{formatDue(item.due)}</span>
        </div>
      </div>

      {expanded && (
        <div id={detailsId} className="work-row-details">
          <dl className="details-grid">
            <div className="details-item">
              <dt className="details-label">Job ID</dt>
              <dd className="details-value is-mono">{item.id}</dd>
            </div>
            <div className="details-item">
              <dt className="details-label">Client &amp; Brand</dt>
              <dd className="details-value">
                {item.client} · {item.brand}
              </dd>
            </div>
            <div className="details-item">
              <dt className="details-label">Deliverable Type</dt>
              <dd className="details-value">{item.type}</dd>
            </div>
            <div className="details-item">
              <dt className="details-label">Due Date</dt>
              <dd className="details-value is-mono">
                {item.due} ({formatFullDate(item.due)})
              </dd>
            </div>
            <div className="details-item">
              <dt className="details-label">Status</dt>
              <dd className="details-value">
                {STATUS_LABELS[item.status] ?? item.status}
              </dd>
            </div>
            <div className="details-item">
              <dt className="details-label">Priority</dt>
              <dd className="details-value">
                {PRIORITY_LABELS[item.priority] ?? item.priority}
              </dd>
            </div>
            <div className="details-item">
              <dt className="details-label">Assigned To</dt>
              <dd className="details-value">{resolvedOwners.join(", ")}</dd>
            </div>
          </dl>
        </div>
      )}
    </li>
  );
}
