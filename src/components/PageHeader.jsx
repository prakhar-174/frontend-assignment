/**
 * Page header displaying section eyebrow, page title, and item/client summary.
 */
export function PageHeader({ subtitle }) {
  return (
    <header className="page-head">
      <p className="eyebrow">Production</p>
      <h1>All work</h1>
      <p className="subtitle">{subtitle}</p>
    </header>
  );
}
