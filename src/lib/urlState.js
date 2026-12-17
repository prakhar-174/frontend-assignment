import { STATUS_ORDER } from "./workLogic.js";

const VALID_STATES = new Set(["normal", "empty", "overloaded"]);
const VALID_SUMMARIES = new Set(["late", "stuck", "due_next"]);
const VALID_STATUSES = new Set(STATUS_ORDER);
const MAX_QUERY_LENGTH = 120;
const MAX_PARAM_LENGTH = 80;

export const EMPTY_FILTERS = {
  summary: null,
  client: "",
  owner: "",
  status: "",
  q: "",
};

function sanitizeTextParam(value, maxLength) {
  if (typeof value !== "string") return "";
  let cleaned = "";
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (code >= 0x20 && code !== 0x7f) {
      cleaned += ch;
    }
  }
  return cleaned.slice(0, maxLength);
}

/**
 * Reads and validates dataset state and active filters from a URL query string.
 */
export function readUrlState(
  search = typeof window !== "undefined" ? window.location.search : ""
) {
  const params = new URLSearchParams(search);
  const rawState = params.get("state") ?? "normal";
  const rawSummary = params.get("summary");
  const rawStatus = params.get("status") ?? "";

  return {
    dataState: VALID_STATES.has(rawState) ? rawState : "normal",
    filters: {
      summary: rawSummary && VALID_SUMMARIES.has(rawSummary) ? rawSummary : null,
      client: sanitizeTextParam(params.get("client") ?? "", MAX_PARAM_LENGTH).trim(),
      owner: sanitizeTextParam(params.get("owner") ?? "", 16).trim(),
      status: VALID_STATUSES.has(rawStatus) ? rawStatus : "",
      q: sanitizeTextParam(params.get("q") ?? "", MAX_QUERY_LENGTH),
    },
  };
}

/**
 * Validates client and owner filter parameters against loaded directory options.
 */
export function sanitizeFiltersWithOptions(filters, options) {
  const validClients = new Set(options.clients);
  const validOwners = new Set(options.owners.map((person) => person.initials));

  const nextClient =
    filters.client && validClients.size > 0 && !validClients.has(filters.client)
      ? ""
      : filters.client;
  const nextOwner =
    filters.owner && validOwners.size > 0 && !validOwners.has(filters.owner)
      ? ""
      : filters.owner;

  if (nextClient === filters.client && nextOwner === filters.owner) {
    return filters;
  }

  return {
    ...filters,
    client: nextClient,
    owner: nextOwner,
  };
}

/**
 * Syncs dataset state and active filters to the browser URL without reloading.
 */
export function writeUrlState({ dataState, filters }) {
  const params = new URLSearchParams();

  if (dataState && dataState !== "normal") {
    params.set("state", dataState);
  }
  if (filters.summary && VALID_SUMMARIES.has(filters.summary)) {
    params.set("summary", filters.summary);
  }
  if (filters.client) {
    params.set("client", sanitizeTextParam(filters.client, MAX_PARAM_LENGTH));
  }
  if (filters.owner) {
    params.set("owner", sanitizeTextParam(filters.owner, 16));
  }
  if (filters.status && VALID_STATUSES.has(filters.status)) {
    params.set("status", filters.status);
  }
  const safeQuery = sanitizeTextParam(filters.q, MAX_QUERY_LENGTH).trim();
  if (safeQuery) {
    params.set("q", safeQuery);
  }

  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (nextUrl !== currentUrl) {
    window.history.replaceState(null, "", nextUrl);
  }
}
