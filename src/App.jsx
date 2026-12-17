import { PageHeader } from "./components/PageHeader";
import { Sidebar } from "./components/Sidebar";
import { WorkTable } from "./components/WorkTable";
import { useWorkData } from "./hooks/useWorkData";

function App() {
  const { today, items, loading, error } = useWorkData();
  const clientNames = [...new Set(items.map((item) => item.client))];
  const subtitle = loading
    ? "Loading work items..."
    : error
      ? "Unable to load work items"
      : `${items.length} items across ${clientNames.length} clients`;

  return (
    <>
      <Sidebar clientNames={clientNames} />
      <main className="main">
        <PageHeader subtitle={subtitle} />
        {loading && (
          <p className="state-message" role="status">
            Loading…
          </p>
        )}
        {!loading && error && (
          <p className="state-message is-error" role="alert">
            {error}
          </p>
        )}
        {!loading && !error && <WorkTable items={items} today={today} />}
      </main>
    </>
  );
}

export default App;
