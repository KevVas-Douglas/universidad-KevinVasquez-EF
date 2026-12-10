import { useEffect, useState } from 'react';
import { Alert, Button, Form, Modal } from 'react-bootstrap';
import { validateInscripcionForm } from '../../utils/validators';

export function InscripcionFormModal({
  show,
  eventos = [],
  participantes = [],
  defaultEventoId = '',
  defaultParticipanteId = '',
  submitting = false,
  serverError = null,
  onSubmit,
  onClose,
}) {
  const [formData, setFormData] = useState({
    evento_id: '',
    participante_id: '',
    observaciones: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (show) {
      setFormData({
        evento_id: defaultEventoId ? String(defaultEventoId) : '',
        participante_id: defaultParticipanteId ? String(defaultParticipanteId) : '',
        observaciones: '',
      });
      setErrors({});
    }
  }, [show, defaultEventoId, defaultParticipanteId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateInscripcionForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    await onSubmit({
      evento_id: Number(formData.evento_id),
      participante_id: Number(formData.participante_id),
      observaciones: formData.observaciones.trim(),
    });
  };

  const eventosDisponibles = eventos.filter(
    (ev) => ev.estado !== 'Cancelado' && ev.estado !== 'Finalizado'
  );

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form noValidate onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title className="h5 fw-bold">Inscribir participante en evento</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {serverError && (
            <Alert variant="danger" className="py-2 small">
              {serverError}
            </Alert>
          )}

          <Form.Group controlId="ins-evento" className="mb-3">
            <Form.Label className="small fw-semibold">Evento académico *</Form.Label>
            <Form.Select
              name="evento_id"
              value={formData.evento_id}
              onChange={handleChange}
              isInvalid={Boolean(errors.evento_id)}
              disabled={Boolean(defaultEventoId)}
            >
              <option value="">Selecciona un evento...</option>
              {eventosDisponibles.map((ev) => (
                <option key={ev.id} value={ev.id} disabled={ev.cupos_disponibles <= 0}>
                  {ev.codigo} — {ev.titulo} ({ev.cupos_disponibles} cupos disp.)
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errors.evento_id}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="ins-participante" className="mb-3">
            <Form.Label className="small fw-semibold">Participante *</Form.Label>
            <Form.Select
              name="participante_id"
              value={formData.participante_id}
              onChange={handleChange}
              isInvalid={Boolean(errors.participante_id)}
              disabled={Boolean(defaultParticipanteId)}
            >
              <option value="">Selecciona un estudiante o docente...</option>
              {participantes.map((part) => (
                <option key={part.id} value={part.id}>
                  {part.codigo} — {part.nombre_completo} ({part.tipo})
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">
              {errors.participante_id}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group controlId="ins-observaciones">
            <Form.Label className="small fw-semibold">Observaciones (opcional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="observaciones"
              placeholder="Ej. Solicita certificado digital o asistencia virtual..."
              value={formData.observaciones}
              onChange={handleChange}
              isInvalid={Boolean(errors.observaciones)}
            />
            <Form.Control.Feedback type="invalid">
              {errors.observaciones}
            </Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" className="btn-uni-accent" disabled={submitting}>
            {submitting ? 'Inscribiendo...' : 'Confirmar inscripción'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
