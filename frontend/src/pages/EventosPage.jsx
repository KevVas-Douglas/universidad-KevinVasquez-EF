import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Col, Row } from 'react-bootstrap';
import { PageHeader } from '../components/layout/PageHeader';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EventoCard } from '../components/eventos/EventoCard';
import { EventoFormModal } from '../components/eventos/EventoFormModal';
import { InscripcionFormModal } from '../components/inscripciones/InscripcionFormModal';
import { useEventosContext } from '../context/EventosContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import {
  ESTADOS_EVENTO,
  MODALIDADES_EVENTO,
  TIPOS_EVENTO,
} from '../utils/constants';
import { extractApiError } from '../utils/formatters';

export function EventosPage() {
  const {
    eventos,
    participantes,
    loading,
    error,
    fetchEventos,
    fetchParticipantes,
    crearEvento,
    actualizarEvento,
    eliminarEvento,
    crearInscripcion,
  } = useEventosContext();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [tipo, setTipo] = useState('');
  const [modalidad, setModalidad] = useState('');
  const [estado, setEstado] = useState('');

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEvento, setEditingEvento] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState(null);

  const [deletingEvento, setDeletingEvento] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [enrollEvento, setEnrollEvento] = useState(null);
  const [enrollSubmitting, setEnrollSubmitting] = useState(false);
  const [enrollServerError, setEnrollServerError] = useState(null);

  const debouncedSearch = useDebounce(search, 200);

  const loadEventos = useCallback(() => {
    fetchEventos({
      q: debouncedSearch,
      tipo,
      modalidad,
      estado,
    }).catch(() => {});
  }, [fetchEventos, debouncedSearch, tipo, modalidad, estado]);

  useEffect(() => {
    loadEventos();
  }, [loadEventos]);

  useEffect(() => {
    fetchParticipantes().catch(() => {});
  }, [fetchParticipantes]);

  const handleOpenCreate = () => {
    setEditingEvento(null);
    setFormServerError(null);
    setShowFormModal(true);
  };

  const handleOpenEdit = (evento) => {
    setEditingEvento(evento);
    setFormServerError(null);
    setShowFormModal(true);
  };

  const handleSaveEvento = async (payload) => {
    setFormSubmitting(true);
    setFormServerError(null);
    try {
      if (editingEvento) {
        await actualizarEvento(editingEvento.id, payload);
        addToast(`Evento "${payload.titulo}" actualizado correctamente.`);
      } else {
        await crearEvento(payload);
        addToast(`Evento "${payload.titulo}" registrado correctamente.`);
      }
      setShowFormModal(false);
      setEditingEvento(null);
    } catch (err) {
      setFormServerError(extractApiError(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEvento) return;
    setDeleteLoading(true);
    try {
      await eliminarEvento(deletingEvento.id);
      addToast(`Evento "${deletingEvento.titulo}" eliminado.`, 'warning');
      setDeletingEvento(null);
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
      addToast('Participante inscrito correctamente en el evento.');
      setEnrollEvento(null);
      loadEventos();
    } catch (err) {
      setEnrollServerError(extractApiError(err));
    } finally {
      setEnrollSubmitting(false);
    }
  };

  const hasActiveFilters = Boolean(search || tipo || modalidad || estado);

  const handleClearFilters = () => {
    setSearch('');
    setTipo('');
    setModalidad('');
    setEstado('');
  };

  return (
    <section>
      <PageHeader
        title="Gestión de Eventos Académicos"
        subtitle="Registra, busca, actualiza y administra conferencias, talleres, seminarios y congresos universitarios."
        icon="bi-calendar-event"
        actions={
          <Button className="btn-uni-primary" onClick={handleOpenCreate}>
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Nuevo evento
          </Button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar por título, código, ponente o sede..."
        hasActiveFilters={hasActiveFilters}
        onClear={handleClearFilters}
        filters={[
          { name: 'tipo', label: 'Tipo', value: tipo, onChange: setTipo, options: TIPOS_EVENTO },
          {
            name: 'modalidad',
            label: 'Modalidad',
            value: modalidad,
            onChange: setModalidad,
            options: MODALIDADES_EVENTO,
          },
          {
            name: 'estado',
            label: 'Estado',
            value: estado,
            onChange: setEstado,
            options: ESTADOS_EVENTO,
          },
        ]}
      />

      {error && <Alert variant="danger">{error}</Alert>}

      {loading.eventos ? (
        <LoadingSpinner message="Cargando eventos académicos..." />
      ) : eventos.length === 0 ? (
        <EmptyState
          icon="bi-calendar2-x"
          title="No se encontraron eventos"
          description={
            hasActiveFilters
              ? 'Prueba ajustando los criterios de búsqueda o limpiando los filtros.'
              : 'Aún no hay eventos registrados. Crea el primero ahora.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline-primary" onClick={handleClearFilters}>
                Limpiar filtros
              </Button>
            ) : (
              <Button className="btn-uni-primary" onClick={handleOpenCreate}>
                Registrar primer evento
              </Button>
            )
          }
        />
      ) : (
        <Row className="g-4">
          {eventos.map((evento) => (
            <Col key={evento.id} xs={12} md={6} xl={4}>
              <EventoCard
                evento={evento}
                onEdit={handleOpenEdit}
                onDelete={setDeletingEvento}
                onInscribir={(ev) => {
                  setEnrollServerError(null);
                  setEnrollEvento(ev);
                }}
              />
            </Col>
          ))}
        </Row>
      )}

      <EventoFormModal
        show={showFormModal}
        initialData={editingEvento}
        submitting={formSubmitting}
        serverError={formServerError}
        onSubmit={handleSaveEvento}
        onClose={() => setShowFormModal(false)}
      />

      <InscripcionFormModal
        show={Boolean(enrollEvento)}
        eventos={eventos}
        participantes={participantes}
        defaultEventoId={enrollEvento?.id || ''}
        submitting={enrollSubmitting}
        serverError={enrollServerError}
        onSubmit={handleEnrollSubmit}
        onClose={() => setEnrollEvento(null)}
      />

      <ConfirmModal
        show={Boolean(deletingEvento)}
        title="Eliminar evento"
        message={
          deletingEvento
            ? `¿Seguro que deseas eliminar el evento "${deletingEvento.titulo}"? También se eliminarán sus inscripciones asociadas.`
            : ''
        }
        confirmLabel="Eliminar evento"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingEvento(null)}
      />
    </section>
  );
}
