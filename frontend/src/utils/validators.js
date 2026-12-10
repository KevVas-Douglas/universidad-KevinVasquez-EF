import {
  ESTADOS_EVENTO,
  MODALIDADES_EVENTO,
  TIPOS_EVENTO,
  TIPOS_PARTICIPANTE,
} from './constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validateEventoForm(values) {
  const errors = {};

  if (!values.codigo?.trim() || values.codigo.trim().length < 3) {
    errors.codigo = 'Ingresa un código de al menos 3 caracteres (ej. EVT-2026-010).';
  }
  if (!values.titulo?.trim() || values.titulo.trim().length < 4) {
    errors.titulo = 'El título debe tener al menos 4 caracteres.';
  }
  if (!values.descripcion?.trim() || values.descripcion.trim().length < 10) {
    errors.descripcion = 'La descripción debe tener al menos 10 caracteres.';
  }
  if (!TIPOS_EVENTO.includes(values.tipo)) {
    errors.tipo = 'Selecciona un tipo de evento válido.';
  }
  if (!MODALIDADES_EVENTO.includes(values.modalidad)) {
    errors.modalidad = 'Selecciona una modalidad válida.';
  }
  if (!DATE_REGEX.test(values.fecha_inicio || '')) {
    errors.fecha_inicio = 'Selecciona una fecha válida (YYYY-MM-DD).';
  }
  if (!TIME_REGEX.test(values.hora_inicio || '')) {
    errors.hora_inicio = 'Ingresa una hora válida (HH:MM).';
  }
  if (!values.ubicacion?.trim() || values.ubicacion.trim().length < 3) {
    errors.ubicacion = 'Ingresa la ubicación o enlace del evento.';
  }
  if (!values.ponente?.trim() || values.ponente.trim().length < 3) {
    errors.ponente = 'Ingresa el nombre del ponente responsable.';
  }

  const cupo = Number(values.cupo_maximo);
  if (!Number.isInteger(cupo) || cupo < 1 || cupo > 2000) {
    errors.cupo_maximo = 'El cupo máximo debe ser un entero entre 1 y 2000.';
  }

  if (values.estado && !ESTADOS_EVENTO.includes(values.estado)) {
    errors.estado = 'Selecciona un estado válido.';
  }

  return errors;
}

export function validateParticipanteForm(values) {
  const errors = {};

  if (!values.codigo?.trim() || values.codigo.trim().length < 3) {
    errors.codigo = 'Ingresa un código institucional válido (mín. 3 caracteres).';
  }
  if (!values.nombres?.trim() || values.nombres.trim().length < 2) {
    errors.nombres = 'Ingresa los nombres del participante.';
  }
  if (!values.apellidos?.trim() || values.apellidos.trim().length < 2) {
    errors.apellidos = 'Ingresa los apellidos del participante.';
  }
  if (!EMAIL_REGEX.test((values.correo || '').trim())) {
    errors.correo = 'Ingresa un correo electrónico válido.';
  }
  if (!TIPOS_PARTICIPANTE.includes(values.tipo)) {
    errors.tipo = 'Selecciona si es Estudiante o Docente.';
  }
  if (!values.facultad?.trim() || values.facultad.trim().length < 3) {
    errors.facultad = 'Ingresa la facultad o dependencia académica.';
  }

  return errors;
}

export function validateInscripcionForm(values) {
  const errors = {};
  if (!values.evento_id) {
    errors.evento_id = 'Selecciona un evento académico.';
  }
  if (!values.participante_id) {
    errors.participante_id = 'Selecciona un participante registrado.';
  }
  if (values.observaciones && values.observaciones.trim().length > 250) {
    errors.observaciones = 'Las observaciones no deben superar los 250 caracteres.';
  }
  return errors;
}
