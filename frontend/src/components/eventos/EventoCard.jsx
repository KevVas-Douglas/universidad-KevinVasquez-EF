import { Button, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import {
  calculateOccupancyPercent,
  formatFecha,
  getOccupancyVariant,
} from '../../utils/formatters';

export function EventoCard({ evento, onEdit, onDelete, onInscribir }) {
  const percent = calculateOccupancyPercent(evento.inscritos_count, evento.cupo_maximo);
  const barVariant = getOccupancyVariant(percent);
  const canEnroll =
    evento.cupos_disponibles > 0 &&
    evento.estado !== 'Cancelado' &&
    evento.estado !== 'Finalizado';

  return (
    <article className="uni-card uni-card-hover p-3 h-100 d-flex flex-column">
      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div className="d-flex flex-wrap gap-1">
          <StatusBadge value={evento.tipo} />
          <StatusBadge value={evento.modalidad} />
        </div>
        <StatusBadge value={evento.estado} />
      </div>

      <div className="text-muted small fw-semibold mb-1">{evento.codigo}</div>
      <h2 className="h6 fw-bold mb-2">
        <Link
          to={`/eventos/${evento.id}`}
          className="text-decoration-none text-dark stretched-link-title"
        >
          {evento.titulo}
        </Link>
      </h2>

      <p className="text-muted small mb-3 flex-grow-1">{evento.descripcion}</p>

      <ul className="list-unstyled small text-muted mb-3 d-flex flex-column gap-1">
        <li>
          <i className="bi bi-calendar3 me-2 text-primary" aria-hidden="true" />
          {formatFecha(evento.fecha_inicio)} — {evento.hora_inicio} h
        </li>
        <li>
          <i className="bi bi-geo-alt me-2 text-primary" aria-hidden="true" />
          {evento.ubicacion}
        </li>
        <li>
          <i className="bi bi-person-badge me-2 text-primary" aria-hidden="true" />
          {evento.ponente}
        </li>
      </ul>

      <div className="mb-3">
        <div className="d-flex justify-content-between small mb-1">
          <span className="fw-semibold">
            Inscritos: {evento.inscritos_count} / {evento.cupo_maximo}
          </span>
          <span className="text-muted">
            {evento.cupos_disponibles > 0
              ? `${evento.cupos_disponibles} disponibles`
              : 'Sin cupos'}
          </span>
        </div>
        <ProgressBar
          now={percent}
          variant={barVariant}
          className="capacity-bar"
          aria-label={`Ocupación del ${percent}%`}
        />
      </div>

      <div className="d-flex flex-wrap gap-2 pt-2 border-top">
        <Button
          as={Link}
          to={`/eventos/${evento.id}`}
          size="sm"
          variant="outline-primary"
          className="flex-grow-1"
        >
          <i className="bi bi-eye me-1" aria-hidden="true" />
          Ver inscritos
        </Button>

        {onInscribir && (
          <Button
            size="sm"
            variant="success"
            disabled={!canEnroll}
            onClick={() => onInscribir(evento)}
            aria-label={`Inscribir en ${evento.titulo}`}
          >
            <i className="bi bi-person-plus me-1" aria-hidden="true" />
            Inscribir
          </Button>
        )}

        {onEdit && (
          <Button
            size="sm"
            variant="outline-secondary"
            onClick={() => onEdit(evento)}
            aria-label={`Editar ${evento.titulo}`}
          >
            <i className="bi bi-pencil" aria-hidden="true" />
          </Button>
        )}

        {onDelete && (
          <Button
            size="sm"
            variant="outline-danger"
            onClick={() => onDelete(evento)}
            aria-label={`Eliminar ${evento.titulo}`}
          >
            <i className="bi bi-trash" aria-hidden="true" />
          </Button>
        )}
      </div>
    </article>
  );
}
