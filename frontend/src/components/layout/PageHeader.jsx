export function PageHeader({ title, subtitle, icon, actions }) {
  return (
    <header className="page-header-banner mb-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
      <div>
        <h1 className="h4 fw-bold mb-1 d-flex align-items-center gap-2">
          {icon && <i className={`bi ${icon} text-primary`} aria-hidden="true" />}
          <span>{title}</span>
        </h1>
        {subtitle && <p className="text-muted mb-0 small">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
