import { STATUS_LABELS, formatDue, isDone, isOverdue } from "../lib/workLogic";

const COLUMNS = ["ID", "Title", "Client", "Brand", "Type", "Status", "Priority", "Owners", "Due"];

function WorkRow({ item, today }) {
  const done = isDone(item);
  const overdue = isOverdue(item, today);
  const statusClass =
    item.status === "todo" ? "todo" : done ? "done" : "";

  return (
    <tr className={done ? "is-done" : undefined}>
      <td className="id">{item.id}</td>
      <td className="title">{item.title}</td>
      <td className="client">{item.client}</td>
      <td className="brand-cell">{item.brand}</td>
      <td className="type">{item.type}</td>
      <td>
        <span className={`status ${statusClass}`.trim()}>
          {STATUS_LABELS[item.status] ?? item.status}
        </span>
      </td>
      <td>
        <span className={`priority ${item.priority}`}>{item.priority}</span>
      </td>
      <td className="owners">{item.owners.join(" · ")}</td>
      <td className={`due${overdue ? " is-overdue" : ""}`}>
        {formatDue(item.due)}
      </td>
    </tr>
  );
}

/**
 * Renders the 9-column All work table matching the starting screen.
 */
export function WorkTable({ items, today }) {
  return (
    <table className="work-table">
      <thead>
        <tr>
          {COLUMNS.map((column) => (
            <th key={column}>{column}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <WorkRow key={item.id} item={item} today={today} />
        ))}
      </tbody>
    </table>
  );
}
