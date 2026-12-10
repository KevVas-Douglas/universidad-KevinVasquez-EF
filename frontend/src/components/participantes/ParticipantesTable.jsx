import { Button, Table } from 'react-bootstrap';
import { StatusBadge } from '../common/StatusBadge';

export function ParticipantesTable({ participantes, onEdit, onDelete, onInscribir }) {
  return (
    <div className="uni-card overflow-hidden">
      <Table responsive hover className="mb-0 align-middle">
        <thead>
          <tr>
            <th>Código</th>
            <th>Participante</th>
            <th>Rol</th>
            <th>Facultad</th>
            <th>Correo</th>
            <th className="text-center">Inscripciones</th>
            <th className="text-end">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {participantes.map((part) => (
            <tr key={part.id}>
              <td className="fw-semibold text-nowrap">{part.codigo}</td>
              <td>
                <div className="fw-semibold">{part.nombre_completo}</div>
                {part.telefono && <div className="text-muted small">{part.telefono}</div>}
              </td>
              <td>
                <StatusBadge value={part.tipo} />
              </td>
              <td>{part.facultad}</td>
              <td className="small text-muted">{part.correo}</td>
              <td className="text-center">
                <span className="badge bg-light text-dark border">
                  {part.inscripciones_count}
                </span>
              </td>
              <td className="text-end text-nowrap">
                <div className="d-inline-flex gap-1">
                  {onInscribir && (
                    <Button
                      size="sm"
                      variant="outline-success"
                      onClick={() => onInscribir(part)}
                      aria-label={`Inscribir a ${part.nombre_completo}`}
                    >
                      <i className="bi bi-calendar-plus" aria-hidden="true" />
                    </Button>
                  )}
                  {onEdit && (
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      onClick={() => onEdit(part)}
                      aria-label={`Editar a ${part.nombre_completo}`}
                    >
                      <i className="bi bi-pencil" aria-hidden="true" />
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => onDelete(part)}
                      aria-label={`Eliminar a ${part.nombre_completo}`}
                    >
                      <i className="bi bi-trash" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
