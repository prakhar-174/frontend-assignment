/**
 * Crisp 14px SVG icons for non-color status, urgency, and UI cues.
 */
export function StatusIcon({ name }) {
  const props = {
    width: 14,
    height: 14,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "overdue":
      return (
        <svg {...props}>
          <path d="M8 2.2 14.2 13.2H1.8L8 2.2Z" />
          <path d="M8 6.4v3.2" />
          <circle cx="8" cy="11.4" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case "blocked":
      return (
        <svg {...props}>
          <path d="M5.4 2h5.2L14 5.4v5.2L10.6 14H5.4L2 10.6V5.4L5.4 2Z" />
          <path d="m5.5 10.5 5-5" />
        </svg>
      );
    case "client_review":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="5.8" />
          <path d="M8 4.8V8l2.2 1.4" />
        </svg>
      );
    case "in_progress":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="5.8" />
          <path d="M6.8 5.6 10.8 8l-4 2.4V5.6Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "todo":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="5.8" />
        </svg>
      );
    case "done":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="5.8" />
          <path d="m5.5 8.2 1.7 1.7 3.4-3.6" />
        </svg>
      );
    case "chevron-down":
      return (
        <svg {...props}>
          <path d="m4 6 4 4 4-4" />
        </svg>
      );
    case "chevron-right":
      return (
        <svg {...props}>
          <path d="m6 4 4 4-4 4" />
        </svg>
      );
    case "sun":
      return (
        <svg {...props}>
          <circle cx="8" cy="8" r="3" />
          <path d="M8 1.5v1.3M8 13.2v1.3M1.5 8h1.3M13.2 8h1.3M3.4 3.4l.9.9M11.7 11.7l.9.9M12.6 3.4l-.9.9M4.3 11.7l-.9.9" />
        </svg>
      );
    case "moon":
      return (
        <svg {...props}>
          <path d="M13.2 9.8A5.5 5.5 0 0 1 6.2 2.8a5.6 5.6 0 1 0 7 7Z" />
        </svg>
      );
    default:
      return null;
  }
}
