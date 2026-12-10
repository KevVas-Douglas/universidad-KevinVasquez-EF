import { Button, Form, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import { ESTADOS_INSCRIPCION } from '../../utils/constants';
import { formatFechaHora } from '../../utils/formatters';

export function InscritosTable({
  inscripciones,
  showEventoColumn = true,
  onChangeEstado,
  onDelete,
}) {
  return (
    <div className="uni-card overflow-hidden">
      <Table responsive hover className="mb-0 align-middle">
        <thead>
          <tr>
            <th>Participante</th>
            <th>Rol / Facultad</th>
            {showEventoColumn && <th>Evento</th>}
            <th>Fecha registro</th>
            <th>Estado</th>
            <th>Observaciones</th>
            <th className="text-end">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {inscripciones.map((ins) => (
            <tr key={ins.id}>
              <td>
                <div className="fw-semibold">{ins.participante?.nombre_completo}</div>
                <div className="text-muted small">
                  {ins.participante?.codigo} · {ins.participante?.correo}
                </div>
              </td>
              <td>
                <div className="mb-1">
                  <StatusBadge value={ins.participante?.tipo} />
                </div>
                <div className="small text-muted">{ins.participante?.facultad}</div>
              </td>
              {showEventoColumn && (
                <td>
                  <Link
                    to={`/eventos/${ins.evento?.id}`}
                    className="fw-semibold text-decoration-none"
                  >
                    {ins.evento?.titulo}
                  </Link>
                  <div className="small text-muted">{ins.evento?.codigo}</div>
                </td>
              )}
              <td className="small text-muted text-nowrap">
                {formatFechaHora(ins.fecha_inscripcion)}
              </td>
              <td style={{ minWidth: '140px' }}>
                {onChangeEstado ? (
                  <Form.Select
                    size="sm"
                    aria-label={`Estado de inscripción de ${ins.participante?.nombre_completo}`}
                    value={ins.estado}
                    onChange={(e) => onChangeEstado(ins, e.target.value)}
                  >
                    {ESTADOS_INSCRIPCION.map((est) => (
                      <option key={est} value={est}>
                        {est}
                      </option>
                    ))}
                  </Form.Select>
                ) : (
                  <StatusBadge value={ins.estado} />
                )}
              </td>
              <td className="small text-muted">{ins.observaciones || '—'}</td>
              <td className="text-end">
                {onDelete && (
                  <Button
                    size="sm"
                    variant="outline-danger"
                    onClick={() => onDelete(ins)}
                    aria-label={`Eliminar inscripción de ${ins.participante?.nombre_completo}`}
                  >
                    <i className="bi bi-trash" aria-hidden="true" />
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
