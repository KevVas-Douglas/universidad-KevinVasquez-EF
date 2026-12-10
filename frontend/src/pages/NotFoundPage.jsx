import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';

export function NotFoundPage() {
  return (
    <EmptyState
      icon="bi-compass"
      title="Página no encontrada (404)"
      description="La ruta solicitada no existe en la plataforma de eventos universitarios."
      action={
        <Button as={Link} to="/" className="btn-uni-primary">
          Volver al inicio
        </Button>
      }
    />
  );
}
