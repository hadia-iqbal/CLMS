import "./PageHeader.css";
function PageHeader({ title, subtitle, action }) {
  return (
    <div className="d-flex justify-content-between flex-wrap gap-3 mb-4">
      <div>
        <h1 className="h3 mb-1">{title}</h1>
        {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
export default PageHeader;
