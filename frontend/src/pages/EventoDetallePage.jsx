import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Col, ProgressBar, Row } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { eventosApi } from '../api/eventosApi';
import { participantesApi } from '../api/participantesApi';
import { inscripcionesApi } from '../api/inscripcionesApi';
import { PageHeader } from '../components/layout/PageHeader';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EventoFormModal } from '../components/eventos/EventoFormModal';
import { InscripcionFormModal } from '../components/inscripciones/InscripcionFormModal';
import { InscritosTable } from '../components/inscripciones/InscritosTable';
import { useToast } from '../context/ToastContext';
import {
  calculateOccupancyPercent,
  extractApiError,
  formatFecha,
  getOccupancyVariant,
} from '../utils/formatters';

export function EventoDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [evento, setEvento] = useState(null);
  const [participantes, setParticipantes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editServerError, setEditServerError] = useState(null);

  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollSubmitting, setEnrollSubmitting] = useState(false);
  const [enrollServerError, setEnrollServerError] = useState(null);

  const [deletingIns, setDeletingIns] = useState(null);
  const [deletingEvento, setDeletingEvento] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [evData, partData] = await Promise.all([
        eventosApi.getById(id),
        participantesApi.list(),
      ]);
      setEvento(evData);
      setParticipantes(partData.items || []);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleEditSubmit = async (payload) => {
    setEditSubmitting(true);
    setEditServerError(null);
    try {
      await eventosApi.update(evento.id, payload);
      addToast('Evento actualizado correctamente.');
      setShowEditModal(false);
      await loadDetail();
    } catch (err) {
      setEditServerError(extractApiError(err));
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleEnrollSubmit = async (payload) => {
    setEnrollSubmitting(true);
    setEnrollServerError(null);
    try {
      await inscripcionesApi.create(payload);
      addToast('Participante inscrito en el evento.');
      setShowEnrollModal(false);
      await loadDetail();
    } catch (err) {
      setEnrollServerError(extractApiError(err));
    } finally {
      setEnrollSubmitting(false);
    }
  };

  const handleChangeEstado = async (inscripcion, nuevoEstado) => {
    try {
      await inscripcionesApi.update(inscripcion.id, { estado: nuevoEstado });
      addToast(`Estado actualizado a "${nuevoEstado}".`);
      await loadDetail();
    } catch (err) {
      addToast(extractApiError(err), 'danger');
    }
  };

  const handleConfirmDeleteIns = async () => {
    if (!deletingIns) return;
    try {
      await inscripcionesApi.remove(deletingIns.id);
      addToast('Inscripción eliminada.', 'warning');
      setDeletingIns(null);
      await loadDetail();
    } catch (err) {
      addToast(extractApiError(err), 'danger');
    }
  };

  const handleConfirmDeleteEvento = async () => {
    try {
      await eventosApi.remove(evento.id);
      addToast('Evento eliminado correctamente.', 'warning');
      navigate('/eventos');
    } catch (err) {
      addToast(extractApiError(err), 'danger');
      setDeletingEvento(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Cargando detalle del evento..." />;
  }

  if (error || !evento) {
    return (
      <div className="py-4">
        <Alert variant="danger">{error || 'No se encontró el evento solicitado.'}</Alert>
        <Button as={Link} to="/eventos" variant="outline-primary">
          ← Volver a Eventos
        </Button>
      </div>
    );
  }

  const percent = calculateOccupancyPercent(evento.inscritos_count, evento.cupo_maximo);
  const canEnroll =
    evento.cupos_disponibles > 0 &&
    evento.estado !== 'Cancelado' &&
    evento.estado !== 'Finalizado';

  return (
    <section>
      <div className="mb-3">
        <Link to="/eventos" className="text-decoration-none small fw-semibold">
          ← Volver al listado de eventos
        </Link>
      </div>

      <PageHeader
        title={evento.titulo}
        subtitle={`Código ${evento.codigo} · Ponente: ${evento.ponente}`}
        icon="bi-calendar-check"
        actions={
          <>
            <Button
              className="btn-uni-accent"
              size="sm"
              disabled={!canEnroll}
              onClick={() => {
                setEnrollServerError(null);
                setShowEnrollModal(true);
              }}
            >
              <i className="bi bi-person-plus me-1" aria-hidden="true" />
              Inscribir participante
            </Button>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => {
                setEditServerError(null);
                setShowEditModal(true);
              }}
            >
              <i className="bi bi-pencil me-1" aria-hidden="true" />
              Editar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => setDeletingEvento(true)}
            >
              <i className="bi bi-trash me-1" aria-hidden="true" />
              Eliminar
            </Button>
          </>
        }
      />

      <Row className="g-4 mb-4">
        <Col xs={12} lg={8}>
          <div className="uni-card p-4 h-100">
            <div className="d-flex flex-wrap gap-2 mb-3">
              <StatusBadge value={evento.tipo} />
              <StatusBadge value={evento.modalidad} />
              <StatusBadge value={evento.estado} />
            </div>
            <h2 className="h6 fw-bold mb-2">Descripción del evento</h2>
            <p className="text-muted mb-4">{evento.descripcion}</p>

            <Row className="g-3 small">
              <Col sm={6}>
                <div className="text-muted">Fecha y hora</div>
                <div className="fw-semibold">
                  {formatFecha(evento.fecha_inicio)} — {evento.hora_inicio} h
                </div>
              </Col>
              <Col sm={6}>
                <div className="text-muted">Ubicación / Sala</div>
                <div className="fw-semibold">{evento.ubicacion}</div>
              </Col>
            </Row>
          </div>
        </Col>

        <Col xs={12} lg={4}>
          <div className="uni-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <h2 className="h6 fw-bold mb-3">Aforo y ocupación</h2>
              <div className="d-flex justify-content-between mb-1">
                <span className="small text-muted">Inscritos activos</span>
                <span className="fw-bold">
                  {evento.inscritos_count} / {evento.cupo_maximo}
                </span>
              </div>
              <ProgressBar
                now={percent}
                variant={getOccupancyVariant(percent)}
                className="capacity-bar mb-2"
              />
              <div className="small text-muted">
                {evento.cupos_disponibles > 0
                  ? `Quedan ${evento.cupos_disponibles} cupos disponibles (${percent}% ocupado).`
                  : 'Cupo máximo alcanzado (100% ocupado).'}
              </div>
            </div>
          </div>
        </Col>
      </Row>

      <div className="mb-3 d-flex justify-content-between align-items-center">
        <h2 className="h5 fw-bold mb-0">
          Participantes inscritos ({evento.inscritos?.length || 0})
        </h2>
      </div>

      {evento.inscritos?.length > 0 ? (
        <InscritosTable
          inscripciones={evento.inscritos}
          showEventoColumn={false}
          onChangeEstado={handleChangeEstado}
          onDelete={setDeletingIns}
        />
      ) : (
        <EmptyState
          icon="bi-people"
          title="Sin participantes inscritos"
          description="Inscribe estudiantes o docentes a este evento usando el botón superior."
          action={
            canEnroll && (
              <Button
                className="btn-uni-accent"
                onClick={() => setShowEnrollModal(true)}
              >
                Inscribir primer participante
              </Button>
            )
          }
        />
      )}

      <EventoFormModal
        show={showEditModal}
        initialData={evento}
        submitting={editSubmitting}
        serverError={editServerError}
        onSubmit={handleEditSubmit}
        onClose={() => setShowEditModal(false)}
      />

      <InscripcionFormModal
        show={showEnrollModal}
        eventos={[evento]}
        participantes={participantes}
        defaultEventoId={evento.id}
        submitting={enrollSubmitting}
        serverError={enrollServerError}
        onSubmit={handleEnrollSubmit}
        onClose={() => setShowEnrollModal(false)}
      />

      <ConfirmModal
        show={Boolean(deletingIns)}
        title="Eliminar inscripción"
        message={
          deletingIns
            ? `¿Deseas eliminar la inscripción de ${deletingIns.participante?.nombre_completo}?`
            : ''
        }
        confirmLabel="Eliminar inscripción"
        onConfirm={handleConfirmDeleteIns}
        onCancel={() => setDeletingIns(null)}
      />

      <ConfirmModal
        show={deletingEvento}
        title="Eliminar evento"
        message={`¿Seguro que deseas eliminar "${evento.titulo}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar evento"
        onConfirm={handleConfirmDeleteEvento}
        onCancel={() => setDeletingEvento(false)}
      />
    </section>
  );
}
