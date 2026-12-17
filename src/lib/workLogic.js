export const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

export const STATUS_ORDER = ["todo", "in_progress", "client_review", "blocked", "done"];

export const PRIORITY_LABELS = {
  urgent: "Urgent",
  high: "High",
  normal: "Normal",
  low: "Low",
};

export const INITIAL_GROUP_LIMIT = 10;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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

function parseIsoUtc(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Adds a whole number of days to an ISO date string (YYYY-MM-DD) in UTC.
 */
export function addDays(iso, days) {
  const date = parseIsoUtc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Returns the whole-day difference (toIso - fromIso).
 */
export function diffDays(fromIso, toIso) {
  const msPerDay = 86400000;
  return Math.round((parseIsoUtc(toIso) - parseIsoUtc(fromIso)) / msPerDay);
}

/**
 * Formats an ISO date string (YYYY-MM-DD) as "Nov 17".
 */
export function formatDue(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) as "Fri, Nov 20, 2026".
 */
export function formatFullDate(iso) {
  const date = parseIsoUtc(iso);
  const weekday = WEEKDAYS[date.getUTCDay()];
  const month = MONTHS[date.getUTCMonth()];
  return `${weekday}, ${month} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

/**
 * Returns a concise relative due label anchored to today (e.g. "4d late", "Today", "In 2d").
 */
export function formatRelativeDue(due, today) {
  if (!today) return formatDue(due);
  const delta = diffDays(today, due);
  if (delta < 0) return `${Math.abs(delta)}d late`;
  if (delta === 0) return "Today";
  if (delta === 1) return "Tomorrow";
  return `In ${delta}d`;
}

export function isDone(item) {
  return item.status === "done";
}

export function isOverdue(item, today) {
  return !isDone(item) && Boolean(today) && item.due < today;
}

export function isDueToday(item, today) {
  return !isDone(item) && Boolean(today) && item.due === today;
}

export function isStuck(item) {
  return item.status === "blocked" || item.status === "client_review";
}

export function isDueTodayOrNext(item, today, windowDays = 7) {
  if (isDone(item) || !today) return false;
  const end = addDays(today, windowDays);
  return item.due >= today && item.due <= end;
}

/**
 * Generates an overloaded (5x = 250) dataset from real items with unique IDs.
 */
export function buildOverloadedItems(items, factor = 5) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const result = [];
  for (let copy = 1; copy <= factor; copy += 1) {
    for (const item of items) {
      result.push(copy === 1 ? item : { ...item, id: `${item.id}-${copy}` });
    }
  }
  return result;
}

/**
 * Computes totals across all open jobs for the 3 summary filter cards.
 */
export function getSummaryCounts(items, today) {
  let open = 0;
  let done = 0;
  let late = 0;
  let blocked = 0;
  let clientReview = 0;
  let dueToday = 0;
  let dueNext = 0;

  for (const item of items) {
    if (isDone(item)) {
      done += 1;
      continue;
    }
    open += 1;
    if (isOverdue(item, today)) late += 1;
    if (item.status === "blocked") blocked += 1;
    if (item.status === "client_review") clientReview += 1;
    if (isDueToday(item, today)) {
      dueToday += 1;
    } else if (isDueTodayOrNext(item, today, 7)) {
      dueNext += 1;
    }
  }

  return {
    open,
    done,
    late,
    stuck: blocked + clientReview,
    blocked,
    clientReview,
    dueTodayAndNext: dueToday + dueNext,
    dueToday,
    dueNext,
  };
}

/**
 * Filters items to all open jobs matching a summary card key ("late" | "stuck" | "due_next").
 */
export function filterBySummary(items, summaryKey, today) {
  if (!summaryKey) return items;
  if (summaryKey === "late") return items.filter((item) => isOverdue(item, today));
  if (summaryKey === "stuck") return items.filter((item) => isStuck(item));
  if (summaryKey === "due_next") return items.filter((item) => isDueTodayOrNext(item, today, 7));
  return items;
}

/**
 * Applies summary card filter plus combinable client, owner, status, and text search filters.
 */
export function filterWorkItems(items, filters, today, peopleMap) {
  const { summary, client, owner, status, q } = filters;
  const query = q.trim().toLowerCase();

  let result = filterBySummary(items, summary, today);

  if (client) {
    result = result.filter((item) => item.client === client);
  }

  if (owner) {
    result = result.filter((item) => item.owners.includes(owner));
  }

  if (status) {
    result = result.filter((item) => item.status === status);
  }

  if (query) {
    result = result.filter((item) => {
      const ownerNames = item.owners.map((initials) => peopleMap.get(initials)?.name ?? "");
      const haystack = [
        item.id,
        item.title,
        item.client,
        item.brand,
        item.type,
        ...item.owners,
        ...ownerNames,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  return result;
}

/**
 * Returns sorted filter dropdown options derived from the loaded dataset.
 */
export function getFilterOptions(items, people) {
  const clients = [...new Set(items.map((item) => item.client))].sort((a, b) => a.localeCompare(b));
  const ownerInitials = new Set(items.flatMap((item) => item.owners));
  const owners = people
    .filter((person) => ownerInitials.size === 0 || ownerInitials.has(person.initials))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    clients,
    owners,
    statuses: STATUS_ORDER,
  };
}

/**
 * Sorts items by due date ascending, then priority (urgent -> low), status, and id.
 */
export function sortWorkItems(items) {
  return [...items].sort((a, b) => {
    const dueDiff = a.due.localeCompare(b.due);
    if (dueDiff !== 0) return dueDiff;

    const priorityDiff = (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99);
    if (priorityDiff !== 0) return priorityDiff;

    const statusDiff = (STATUS_RANK[a.status] ?? 99) - (STATUS_RANK[b.status] ?? 99);
    if (statusDiff !== 0) return statusDiff;

    return a.id.localeCompare(b.id);
  });
}

const GROUP_META = [
  { key: "overdue", label: "Overdue", hint: "Open past due date", defaultExpanded: true },
  { key: "blocked", label: "Blocked", hint: "Stopped internally", defaultExpanded: true },
  { key: "due_today", label: "Due today", hint: "Due on today's date", defaultExpanded: true },
  { key: "client_review", label: "Waiting on client", hint: "With client for sign-off", defaultExpanded: true },
  { key: "upcoming", label: "Upcoming", hint: "Future open deliverables", defaultExpanded: true },
  { key: "done", label: "Done", hint: "Completed work", defaultExpanded: false },
];

/**
 * Assigns each item to exactly one group (first match in urgency order)
 * and sorts items within each group by due date, then priority.
 */
export function groupWorkItems(items, today) {
  const buckets = {
    overdue: [],
    blocked: [],
    due_today: [],
    client_review: [],
    upcoming: [],
    done: [],
  };

  for (const item of items) {
    if (isDone(item)) {
      buckets.done.push(item);
    } else if (isOverdue(item, today)) {
      buckets.overdue.push(item);
    } else if (item.status === "blocked") {
      buckets.blocked.push(item);
    } else if (isDueToday(item, today)) {
      buckets.due_today.push(item);
    } else if (item.status === "client_review") {
      buckets.client_review.push(item);
    } else {
      buckets.upcoming.push(item);
    }
  }

  return GROUP_META.map((meta) => ({
    ...meta,
    items: sortWorkItems(buckets[meta.key]),
  }));
}

/**
 * Indexes people by initials for O(1) name & role lookup.
 */
export function buildPeopleMap(people) {
  const map = new Map();
  for (const person of people) {
    map.set(person.initials, person);
  }
  return map;
}
