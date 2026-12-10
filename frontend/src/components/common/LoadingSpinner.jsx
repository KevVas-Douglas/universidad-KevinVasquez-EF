import { Spinner } from 'react-bootstrap';

export function LoadingSpinner({ message = 'Cargando información...' }) {
  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center py-5 text-muted"
      role="status"
      aria-live="polite"
    >
      <Spinner animation="border" variant="primary" className="mb-3" />
      <span>{message}</span>
    </div>
  );
}
