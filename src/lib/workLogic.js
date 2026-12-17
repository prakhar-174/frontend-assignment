export const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const PRIORITY_RANK = {
  urgent: 0,
  high: 1,
  normal: 2,
  low: 3,
};

const STATUS_RANK = {
  blocked: 0,
  client_review: 1,
  in_progress: 2,
  todo: 3,
  done: 4,
};

/**
 * Formats an ISO date string (YYYY-MM-DD) as a short month and day (e.g. "Nov 17").
 */
export function formatDue(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

/**
 * Returns true if the work item has status "done".
 */
export function isDone(item) {
  return item.status === "done";
}

/**
 * Returns true if the work item is not done and its due date is strictly before today.
 */
export function isOverdue(item, today) {
  return !isDone(item) && Boolean(today) && item.due < today;
}

/**
 * Returns true if the work item is not done and its due date equals today.
 */
export function isDueToday(item, today) {
  return !isDone(item) && Boolean(today) && item.due === today;
}

/**
 * Returns true if the work item is blocked or waiting on client review.
 */
export function isStuck(item) {
  return item.status === "blocked" || item.status === "client_review";
}

function getUrgencyBucket(item, today) {
  if (isDone(item)) return 3;
  if (isOverdue(item, today)) return 0;
  if (isDueToday(item, today)) return 1;
  return 2;
}

/**
 * Returns a new array of work items sorted by urgency bucket (overdue, due today,
 * upcoming, done), then due date ascending, priority, status, and id.
 */
export function sortWorkItems(items, today) {
  return [...items].sort((a, b) => {
    const bucketDiff = getUrgencyBucket(a, today) - getUrgencyBucket(b, today);
    if (bucketDiff !== 0) return bucketDiff;

    const dueDiff = a.due.localeCompare(b.due);
    if (dueDiff !== 0) return dueDiff;

    const priorityDiff = (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99);
    if (priorityDiff !== 0) return priorityDiff;

    const statusDiff = (STATUS_RANK[a.status] ?? 99) - (STATUS_RANK[b.status] ?? 99);
    if (statusDiff !== 0) return statusDiff;

    return a.id.localeCompare(b.id);
  });
}
