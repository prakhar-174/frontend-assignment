import { STATUS_ORDER } from "./workLogic.js";

const VALID_STATES = new Set(["normal", "empty", "overloaded"]);
const VALID_SUMMARIES = new Set(["late", "stuck", "due_next"]);
const VALID_STATUSES = new Set(STATUS_ORDER);

export const EMPTY_FILTERS = {
  summary: null,
  client: "",
  owner: "",
  status: "",
  q: "",
};

/**
 * Reads dataset state and active filters from a URL query string.
 */
export function readUrlState(search = window.location.search) {
  const params = new URLSearchParams(search);
  const rawState = params.get("state") ?? "normal";
  const rawSummary = params.get("summary");
  const rawStatus = params.get("status") ?? "";

  return {
    dataState: VALID_STATES.has(rawState) ? rawState : "normal",
    filters: {
      summary: rawSummary && VALID_SUMMARIES.has(rawSummary) ? rawSummary : null,
      client: params.get("client") ?? "",
      owner: params.get("owner") ?? "",
      status: VALID_STATUSES.has(rawStatus) ? rawStatus : "",
      q: params.get("q") ?? "",
    },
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
  if (filters.summary) params.set("summary", filters.summary);
  if (filters.client) params.set("client", filters.client);
  if (filters.owner) params.set("owner", filters.owner);
  if (filters.status) params.set("status", filters.status);
  if (filters.q.trim()) params.set("q", filters.q.trim());

  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (nextUrl !== currentUrl) {
    window.history.replaceState(null, "", nextUrl);
  }
}
