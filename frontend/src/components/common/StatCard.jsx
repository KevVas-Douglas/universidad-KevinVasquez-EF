export function StatCard({ title, value, subtitle, icon, color = 'primary' }) {
  return (
    <div className="uni-card p-3 h-100 d-flex align-items-center justify-content-between gap-3">
      <div>
        <div className="text-muted small fw-semibold text-uppercase">{title}</div>
        <div className="fs-2 fw-bold lh-sm my-1">{value}</div>
        {subtitle && <div className="text-muted small">{subtitle}</div>}
      </div>
      {icon && (
        <div className={`stat-icon-box bg-${color} bg-opacity-10 text-${color}`}>
          <i className={`bi ${icon}`} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
