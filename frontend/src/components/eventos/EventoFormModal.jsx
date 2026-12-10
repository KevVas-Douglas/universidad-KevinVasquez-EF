import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';
import {
  ESTADOS_EVENTO,
  MODALIDADES_EVENTO,
  TIPOS_EVENTO,
} from '../../utils/constants';
import { validateEventoForm } from '../../utils/validators';

const INITIAL_STATE = {
  codigo: '',
  titulo: '',
  descripcion: '',
  tipo: 'Conferencia',
  modalidad: 'Presencial',
  fecha_inicio: '',
  hora_inicio: '10:00',
  ubicacion: '',
  ponente: '',
  cupo_maximo: 50,
  estado: 'Programado',
};

export function EventoFormModal({
  show,
  initialData = null,
  submitting = false,
  serverError = null,
  onSubmit,
  onClose,
}) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(initialData?.id);

  useEffect(() => {
    if (show) {
      if (initialData) {
        setFormData({
          codigo: initialData.codigo || '',
          titulo: initialData.titulo || '',
          descripcion: initialData.descripcion || '',
          tipo: initialData.tipo || 'Conferencia',
          modalidad: initialData.modalidad || 'Presencial',
          fecha_inicio: initialData.fecha_inicio || '',
          hora_inicio: initialData.hora_inicio || '10:00',
          ubicacion: initialData.ubicacion || '',
          ponente: initialData.ponente || '',
          cupo_maximo: initialData.cupo_maximo ?? 50,
          estado: initialData.estado || 'Programado',
        });
      } else {
        setFormData(INITIAL_STATE);
      }
      setErrors({});
    }
  }, [show, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'cupo_maximo' ? (value === '' ? '' : Number(value)) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateEventoForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    await onSubmit({
      ...formData,
      codigo: formData.codigo.trim().toUpperCase(),
      titulo: formData.titulo.trim(),
      descripcion: formData.descripcion.trim(),
      ubicacion: formData.ubicacion.trim(),
      ponente: formData.ponente.trim(),
      cupo_maximo: Number(formData.cupo_maximo),
    });
  };

  return (
    <Modal show={show} onHide={onClose} size="lg" centered>
      <Form noValidate onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title className="h5 fw-bold">
            {isEditing ? 'Actualizar evento académico' : 'Registrar nuevo evento'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {serverError && (
            <Alert variant="danger" className="py-2 small">
              {serverError}
            </Alert>
          )}

          <Row className="g-3">
            <Col md={4}>
              <Form.Group controlId="evento-codigo">
                <Form.Label className="small fw-semibold">Código *</Form.Label>
                <Form.Control
                  name="codigo"
                  placeholder="EVT-2026-010"
                  value={formData.codigo}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.codigo)}
                />
                <Form.Control.Feedback type="invalid">{errors.codigo}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={8}>
              <Form.Group controlId="evento-titulo">
                <Form.Label className="small fw-semibold">Título del evento *</Form.Label>
                <Form.Control
                  name="titulo"
                  placeholder="Ej. Taller de React y Pruebas Unitarias"
                  value={formData.titulo}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.titulo)}
                />
                <Form.Control.Feedback type="invalid">{errors.titulo}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="evento-tipo">
                <Form.Label className="small fw-semibold">Tipo *</Form.Label>
                <Form.Select
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.tipo)}
                >
                  {TIPOS_EVENTO.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.tipo}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="evento-modalidad">
                <Form.Label className="small fw-semibold">Modalidad *</Form.Label>
                <Form.Select
                  name="modalidad"
                  value={formData.modalidad}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.modalidad)}
                >
                  {MODALIDADES_EVENTO.map((mod) => (
                    <option key={mod} value={mod}>
                      {mod}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.modalidad}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="evento-estado">
                <Form.Label className="small fw-semibold">Estado</Form.Label>
                <Form.Select
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.estado)}
                >
                  {ESTADOS_EVENTO.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.estado}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="evento-fecha">
                <Form.Label className="small fw-semibold">Fecha de inicio *</Form.Label>
                <Form.Control
                  type="date"
                  name="fecha_inicio"
                  value={formData.fecha_inicio}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.fecha_inicio)}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.fecha_inicio}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="evento-hora">
                <Form.Label className="small fw-semibold">Hora de inicio *</Form.Label>
                <Form.Control
                  type="time"
                  name="hora_inicio"
                  value={formData.hora_inicio}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.hora_inicio)}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.hora_inicio}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group controlId="evento-cupo">
                <Form.Label className="small fw-semibold">Cupo máximo *</Form.Label>
                <Form.Control
                  type="number"
                  min={1}
                  max={2000}
                  name="cupo_maximo"
                  value={formData.cupo_maximo}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.cupo_maximo)}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.cupo_maximo}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="evento-ubicacion">
                <Form.Label className="small fw-semibold">Ubicación / Sala *</Form.Label>
                <Form.Control
                  name="ubicacion"
                  placeholder="Auditorio Central o enlace virtual"
                  value={formData.ubicacion}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.ubicacion)}
                />
                <Form.Control.Feedback type="invalid">{errors.ubicacion}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="evento-ponente">
                <Form.Label className="small fw-semibold">Ponente / Responsable *</Form.Label>
                <Form.Control
                  name="ponente"
                  placeholder="Ej. Mg. Roberto Fernández"
                  value={formData.ponente}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.ponente)}
                />
                <Form.Control.Feedback type="invalid">{errors.ponente}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group controlId="evento-descripcion">
                <Form.Label className="small fw-semibold">Descripción *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="descripcion"
                  placeholder="Detalla la temática, objetivos y público al que va dirigido el evento..."
                  value={formData.descripcion}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.descripcion)}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.descripcion}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" className="btn-uni-primary" disabled={submitting}>
            {submitting
              ? 'Guardando...'
              : isEditing
              ? 'Guardar cambios'
              : 'Registrar evento'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
