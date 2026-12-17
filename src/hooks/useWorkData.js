import { useEffect, useState } from "react";

/**
 * Loads work items and people/client directory data from public/data/*.json.
 * Manages loading and error states and aborts in-flight requests on unmount.
 */
export function useWorkData() {
  const [state, setState] = useState({
    today: null,
    items: [],
    people: [],
    clients: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const [workRes, directoryRes] = await Promise.all([
          fetch("/data/work-items.json", { signal: controller.signal }),
          fetch("/data/people-and-clients.json", { signal: controller.signal }),
        ]);

        if (!workRes.ok) {
          throw new Error(`Failed to load work items (${workRes.status})`);
        }
        if (!directoryRes.ok) {
          throw new Error(`Failed to load directory (${directoryRes.status})`);
        }

        const [workData, directoryData] = await Promise.all([
          workRes.json(),
          directoryRes.json(),
        ]);

        setState({
          today: workData.today ?? null,
          items: Array.isArray(workData.items) ? workData.items : [],
          people: Array.isArray(directoryData.people) ? directoryData.people : [],
          clients: Array.isArray(directoryData.clients) ? directoryData.clients : [],
          loading: false,
          error: null,
        });
      } catch (err) {
        if (err.name === "AbortError") return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err instanceof Error ? err.message : "Failed to load data",
        }));
      }
    }

    load();
    return () => controller.abort();
  }, []);

  return state;
}
