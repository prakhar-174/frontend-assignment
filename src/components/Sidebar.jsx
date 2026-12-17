const PRODUCTION_LINKS = [
  { label: "All work", active: true },
  { label: "Shoots", active: false },
  { label: "Post", active: false },
  { label: "Deliveries", active: false },
];

const INTERNAL_LINKS = ["Admin", "Hiring"];

/**
 * Left navigation rail matching the starting screen layout.
 */
export function Sidebar({ clientNames }) {
  return (
    <aside className="sidebar">
      <div className="brand">Workspace</div>
      <nav>
        <p className="nav-label">Production</p>
        {PRODUCTION_LINKS.map((link) => (
          <a
            key={link.label}
            className={`nav-link${link.active ? " is-active" : ""}`}
            href="#"
          >
            {link.label}
          </a>
        ))}

        <p className="nav-label">Clients</p>
        <div>
          {clientNames.map((client) => (
            <a key={client} className="nav-link" href="#">
              {client}
            </a>
          ))}
        </div>

        <p className="nav-label">Internal</p>
        {INTERNAL_LINKS.map((label) => (
          <a key={label} className="nav-link" href="#">
            {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
