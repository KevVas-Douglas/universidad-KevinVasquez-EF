import { useCallback, useEffect, useState } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { PageHeader } from '../components/layout/PageHeader';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { InscripcionFormModal } from '../components/inscripciones/InscripcionFormModal';
import { InscritosTable } from '../components/inscripciones/InscritosTable';
import { useEventosContext } from '../context/EventosContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { ESTADOS_INSCRIPCION } from '../utils/constants';
import { extractApiError } from '../utils/formatters';

export function InscripcionesPage() {
  const {
    inscripciones,
    eventos,
    participantes,
    loading,
    error,
    fetchInscripciones,
    fetchEventos,
    fetchParticipantes,
    crearInscripcion,
    actualizarEstadoInscripcion,
    eliminarInscripcion,
  } = useEventosContext();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [eventoId, setEventoId] = useState('');
  const [estado, setEstado] = useState('');

  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollSubmitting, setEnrollSubmitting] = useState(false);
  const [enrollServerError, setEnrollServerError] = useState(null);

  const [deletingIns, setDeletingIns] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const debouncedSearch = useDebounce(search, 200);

  const loadInscripciones = useCallback(() => {
    fetchInscripciones({
      q: debouncedSearch,
      evento_id: eventoId,
      estado,
    }).catch(() => {});
  }, [fetchInscripciones, debouncedSearch, eventoId, estado]);

  useEffect(() => {
    loadInscripciones();
  }, [loadInscripciones]);

  useEffect(() => {
    fetchEventos().catch(() => {});
    fetchParticipantes().catch(() => {});
  }, [fetchEventos, fetchParticipantes]);

  const handleEnrollSubmit = async (payload) => {
    setEnrollSubmitting(true);
    setEnrollServerError(null);
    try {
      await crearInscripcion(payload);
      addToast('Participante inscrito correctamente.');
      setShowEnrollModal(false);
      fetchEventos().catch(() => {});
    } catch (err) {
      setEnrollServerError(extractApiError(err));
    } finally {
      setEnrollSubmitting(false);
    }
  };

  const handleChangeEstado = async (ins, nuevoEstado) => {
    try {
      await actualizarEstadoInscripcion(ins.id, nuevoEstado);
      addToast(`Estado de inscripción cambiado a "${nuevoEstado}".`);
      fetchEventos().catch(() => {});
    } catch (err) {
      addToast(extractApiError(err), 'danger');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingIns) return;
    setDeleteLoading(true);
    try {
      await eliminarInscripcion(deletingIns.id);
      addToast('Inscripción eliminada correctamente.', 'warning');
      setDeletingIns(null);
      fetchEventos().catch(() => {});
    } catch (err) {
      addToast(extractApiError(err), 'danger');
    } finally {
      setDeleteLoading(false);
    }
  };

  const hasActiveFilters = Boolean(search || eventoId || estado);

  return (
    <section>
      <PageHeader
        title="Inscripciones y Consulta de Inscritos"
        subtitle="Inscribe participantes en eventos activos, consulta el padrón de inscritos y registra asistencias."
        icon="bi-card-checklist"
        actions={
          <Button
            className="btn-uni-accent"
            onClick={() => {
              setEnrollServerError(null);
              setShowEnrollModal(true);
            }}
          >
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Nueva inscripción
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar por participante, correo o título de evento..."
        hasActiveFilters={hasActiveFilters}
        onClear={() => {
          setSearch('');
          setEventoId('');
          setEstado('');
        }}
        filters={[
          {
            name: 'evento',
            label: 'Evento',
            value: eventoId,
            onChange: setEventoId,
            options: eventos.map((ev) => ({
              value: String(ev.id),
              label: `${ev.codigo} — ${ev.titulo}`,
            })),
          },
          {
            name: 'estado',
            label: 'Estado',
            value: estado,
            onChange: setEstado,
            options: ESTADOS_INSCRIPCION,
          },
        ]}
      />

      {error && <Alert variant="danger">{error}</Alert>}

      {loading.inscripciones ? (
        <LoadingSpinner message="Consultando listado de inscritos..." />
      ) : inscripciones.length === 0 ? (
        <EmptyState
          icon="bi-clipboard-x"
          title="No hay inscripciones registradas"
          description={
            hasActiveFilters
              ? 'No se encontraron inscripciones con los filtros seleccionados.'
              : 'Inscribe un estudiante o docente a un evento académico.'
          }
          action={
            <Button
              className="btn-uni-accent"
              onClick={() => {
                setEnrollServerError(null);
                setShowEnrollModal(true);
              }}
            >
              Registrar inscripción
            </Button>
          }
        />
      ) : (
        <InscritosTable
          inscripciones={inscripciones}
          showEventoColumn
          onChangeEstado={handleChangeEstado}
          onDelete={setDeletingIns}
        />
      )}

      <InscripcionFormModal
        show={showEnrollModal}
        eventos={eventos}
        participantes={participantes}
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
            ? `¿Seguro que deseas eliminar la inscripción de ${deletingIns.participante?.nombre_completo} en "${deletingIns.evento?.titulo}"?`
            : ''
        }
        confirmLabel="Eliminar"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingIns(null)}
      />
    </section>
  );
}
