import { StatusIcon } from "./StatusIcon";

/**
 * Three summary count cards answering the 3 morning questions across all open jobs
 * and acting as toggleable filters when clicked.
 */
export function SummaryStrip({ counts, activeSummary, onToggleSummary }) {
  const cards = [
    {
      key: "late",
      className: "is-late",
      icon: "overdue",
      label: "What is late?",
      count: counts.late,
      sub: counts.late === 1 ? "1 open job past due" : `${counts.late} open jobs past due`,
    },
    {
      key: "stuck",
      className: "is-stuck",
      icon: "blocked",
      label: "What is stuck?",
      count: counts.stuck,
      sub: `${counts.blocked} blocked · ${counts.clientReview} client review`,
    },
    {
      key: "due_next",
      className: "is-upcoming",
      icon: "client_review",
      label: "Due today & next 7d",
      count: counts.dueTodayAndNext,
      sub: `${counts.dueToday} due today · ${counts.dueNext} next 7 days`,
    },
  ];

  return (
    <section className="summary-strip" aria-label="Morning summary filters">
      {cards.map((card) => {
        const isActive = activeSummary === card.key;
        return (
          <button
            key={card.key}
            type="button"
            className={`summary-card ${card.className}`}
            aria-pressed={isActive}
            onClick={() => onToggleSummary(isActive ? null : card.key)}
          >
            <span className="summary-card-head">
              <span className="summary-card-label">
                <StatusIcon name={card.icon} />
                {card.label}
              </span>
              <span className="summary-card-count">{card.count}</span>
            </span>
            <span className="summary-card-sub">{card.sub}</span>
          </button>
        );
      })}
    </section>
  );
}
