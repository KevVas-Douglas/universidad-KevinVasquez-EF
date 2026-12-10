import { useCallback, useEffect, useState } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { PageHeader } from '../components/layout/PageHeader';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { ParticipanteFormModal } from '../components/participantes/ParticipanteFormModal';
import { ParticipantesTable } from '../components/participantes/ParticipantesTable';
import { InscripcionFormModal } from '../components/inscripciones/InscripcionFormModal';
import { useEventosContext } from '../context/EventosContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { TIPOS_PARTICIPANTE } from '../utils/constants';
import { extractApiError } from '../utils/formatters';

export function ParticipantesPage() {
  const {
    participantes,
    eventos,
    loading,
    error,
    fetchParticipantes,
    fetchEventos,
    crearParticipante,
    actualizarParticipante,
    eliminarParticipante,
    crearInscripcion,
  } = useEventosContext();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [tipo, setTipo] = useState('');

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingPart, setEditingPart] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState(null);

  const [deletingPart, setDeletingPart] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [enrollPart, setEnrollPart] = useState(null);
  const [enrollSubmitting, setEnrollSubmitting] = useState(false);
  const [enrollServerError, setEnrollServerError] = useState(null);

  const debouncedSearch = useDebounce(search, 200);

  const loadParticipantes = useCallback(() => {
    fetchParticipantes({ q: debouncedSearch, tipo }).catch(() => {});
  }, [fetchParticipantes, debouncedSearch, tipo]);

  useEffect(() => {
    loadParticipantes();
  }, [loadParticipantes]);

  useEffect(() => {
    fetchEventos().catch(() => {});
  }, [fetchEventos]);

  const handleOpenCreate = () => {
    setEditingPart(null);
    setFormServerError(null);
    setShowFormModal(true);
  };

  const handleOpenEdit = (part) => {
    setEditingPart(part);
    setFormServerError(null);
    setShowFormModal(true);
  };

  const handleSaveParticipante = async (payload) => {
    setFormSubmitting(true);
    setFormServerError(null);
    try {
      if (editingPart) {
        await actualizarParticipante(editingPart.id, payload);
        addToast(`Datos de ${payload.nombres} ${payload.apellidos} actualizados.`);
      } else {
        await crearParticipante(payload);
        addToast(`Participante ${payload.nombres} ${payload.apellidos} registrado.`);
      }
      setShowFormModal(false);
      setEditingPart(null);
    } catch (err) {
      setFormServerError(extractApiError(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPart) return;
    setDeleteLoading(true);
    try {
      await eliminarParticipante(deletingPart.id);
      addToast(`Participante ${deletingPart.nombre_completo} eliminado.`, 'warning');
      setDeletingPart(null);
    } catch (err) {
      addToast(extractApiError(err), 'danger');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleEnrollSubmit = async (payload) => {
    setEnrollSubmitting(true);
    setEnrollServerError(null);
    try {
      await crearInscripcion(payload);
      addToast('Inscripción registrada correctamente.');
      setEnrollPart(null);
      loadParticipantes();
    } catch (err) {
      setEnrollServerError(extractApiError(err));
    } finally {
      setEnrollSubmitting(false);
    }
  };

  const hasActiveFilters = Boolean(search || tipo);

  return (
    <section>
      <PageHeader
        title="Gestión de Participantes"
        subtitle="Registra estudiantes y docentes e inscríbelos rápidamente en los eventos académicos."
        icon="bi-people"
        actions={
          <Button className="btn-uni-primary" onClick={handleOpenCreate}>
            <i className="bi bi-person-plus me-1" aria-hidden="true" />
            Nuevo participante
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar por código, nombre, correo o facultad..."
        hasActiveFilters={hasActiveFilters}
        onClear={() => {
          setSearch('');
          setTipo('');
        }}
        filters={[
          {
            name: 'tipo',
            label: 'Rol',
            value: tipo,
            onChange: setTipo,
            options: TIPOS_PARTICIPANTE,
          },
        ]}
      />

      {error && <Alert variant="danger">{error}</Alert>}

      {loading.participantes ? (
        <LoadingSpinner message="Cargando directorio de participantes..." />
      ) : participantes.length === 0 ? (
        <EmptyState
          icon="bi-person-x"
          title="No se encontraron participantes"
          description={
            hasActiveFilters
              ? 'No hay registros que coincidan con el filtro aplicado.'
              : 'Registra al primer estudiante o docente para poder inscribirlo en eventos.'
          }
          action={
            <Button className="btn-uni-primary" onClick={handleOpenCreate}>
              Registrar participante
            </Button>
          }
        />
      ) : (
        <ParticipantesTable
          participantes={participantes}
          onEdit={handleOpenEdit}
          onDelete={setDeletingPart}
          onInscribir={(part) => {
            setEnrollServerError(null);
            setEnrollPart(part);
          }}
        />
      )}

      <ParticipanteFormModal
        show={showFormModal}
        initialData={editingPart}
        submitting={formSubmitting}
        serverError={formServerError}
        onSubmit={handleSaveParticipante}
        onClose={() => setShowFormModal(false)}
      />

      <InscripcionFormModal
        show={Boolean(enrollPart)}
        eventos={eventos}
        participantes={participantes}
        defaultParticipanteId={enrollPart?.id || ''}
        submitting={enrollSubmitting}
        serverError={enrollServerError}
        onSubmit={handleEnrollSubmit}
        onClose={() => setEnrollPart(null)}
      />

      <ConfirmModal
        show={Boolean(deletingPart)}
        title="Eliminar participante"
        message={
          deletingPart
            ? `¿Deseas eliminar a ${deletingPart.nombre_completo}? También se eliminarán sus inscripciones.`
            : ''
        }
        confirmLabel="Eliminar"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingPart(null)}
      />
    </section>
  );
}
