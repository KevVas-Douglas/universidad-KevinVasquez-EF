export function EmptyState({ icon = 'bi-inbox', title, description, action }) {
  return (
    <div className="uni-card p-5 text-center">
      <div className="mb-3">
        <i className={`bi ${icon} fs-1 text-muted`} aria-hidden="true" />
      </div>
      <h2 className="h5 fw-bold mb-2">{title}</h2>
      {description && <p className="text-muted mb-3">{description}</p>}
      {action}
    </div>
  );
}
