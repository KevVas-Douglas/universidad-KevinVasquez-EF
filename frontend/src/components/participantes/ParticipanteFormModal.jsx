import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';
import { FACULTADES_SUGERIDAS, TIPOS_PARTICIPANTE } from '../../utils/constants';
import { validateParticipanteForm } from '../../utils/validators';

const INITIAL_STATE = {
  codigo: '',
  nombres: '',
  apellidos: '',
  correo: '',
  tipo: 'Estudiante',
  facultad: 'Ingeniería',
  telefono: '',
};

export function ParticipanteFormModal({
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
          nombres: initialData.nombres || '',
          apellidos: initialData.apellidos || '',
          correo: initialData.correo || '',
          tipo: initialData.tipo || 'Estudiante',
          facultad: initialData.facultad || 'Ingeniería',
          telefono: initialData.telefono || '',
        });
      } else {
        setFormData(INITIAL_STATE);
      }
      setErrors({});
    }
  }, [show, initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateParticipanteForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    await onSubmit({
      ...formData,
      codigo: formData.codigo.trim().toUpperCase(),
      nombres: formData.nombres.trim(),
      apellidos: formData.apellidos.trim(),
      correo: formData.correo.trim().toLowerCase(),
      facultad: formData.facultad.trim(),
      telefono: formData.telefono.trim(),
    });
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Form noValidate onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title className="h5 fw-bold">
            {isEditing ? 'Editar participante' : 'Registrar participante'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {serverError && (
            <Alert variant="danger" className="py-2 small">
              {serverError}
            </Alert>
          )}

          <Row className="g-3">
            <Col md={6}>
              <Form.Group controlId="part-codigo">
                <Form.Label className="small fw-semibold">Código institucional *</Form.Label>
                <Form.Control
                  name="codigo"
                  placeholder="EST-2026-010"
                  value={formData.codigo}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.codigo)}
                />
                <Form.Control.Feedback type="invalid">{errors.codigo}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="part-tipo">
                <Form.Label className="small fw-semibold">Rol universitario *</Form.Label>
                <Form.Select
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.tipo)}
                >
                  {TIPOS_PARTICIPANTE.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">{errors.tipo}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="part-nombres">
                <Form.Label className="small fw-semibold">Nombres *</Form.Label>
                <Form.Control
                  name="nombres"
                  placeholder="Ej. Ana Lucía"
                  value={formData.nombres}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.nombres)}
                />
                <Form.Control.Feedback type="invalid">{errors.nombres}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="part-apellidos">
                <Form.Label className="small fw-semibold">Apellidos *</Form.Label>
                <Form.Control
                  name="apellidos"
                  placeholder="Ej. Quispe Mendoza"
                  value={formData.apellidos}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.apellidos)}
                />
                <Form.Control.Feedback type="invalid">{errors.apellidos}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group controlId="part-correo">
                <Form.Label className="small fw-semibold">Correo institucional *</Form.Label>
                <Form.Control
                  type="email"
                  name="correo"
                  placeholder="usuario@universidad.edu.pe"
                  value={formData.correo}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.correo)}
                />
                <Form.Control.Feedback type="invalid">{errors.correo}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={7}>
              <Form.Group controlId="part-facultad">
                <Form.Label className="small fw-semibold">Facultad *</Form.Label>
                <Form.Control
                  list="facultades-list"
                  name="facultad"
                  placeholder="Ej. Ingeniería"
                  value={formData.facultad}
                  onChange={handleChange}
                  isInvalid={Boolean(errors.facultad)}
                />
                <datalist id="facultades-list">
                  {FACULTADES_SUGERIDAS.map((fac) => (
                    <option key={fac} value={fac} />
                  ))}
                </datalist>
                <Form.Control.Feedback type="invalid">{errors.facultad}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={5}>
              <Form.Group controlId="part-telefono">
                <Form.Label className="small fw-semibold">Teléfono</Form.Label>
                <Form.Control
                  name="telefono"
                  placeholder="987654321"
                  value={formData.telefono}
                  onChange={handleChange}
                />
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
              : 'Registrar participante'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
