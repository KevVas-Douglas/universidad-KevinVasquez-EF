/**
 * Utilidades de formateo para fechas, horas, porcentajes y mensajes de error.
 */

export function formatFecha(fechaIso) {
  if (!fechaIso) return 'Sin fecha';
  const match = String(fechaIso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(fechaIso);
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export function formatFechaHora(isoTimestamp) {
  if (!isoTimestamp) return '—';
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return String(isoTimestamp);
  return date.toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function calculateOccupancyPercent(inscritos, cupoMaximo) {
  const max = Number(cupoMaximo);
  const current = Number(inscritos);
  if (!Number.isFinite(max) || max <= 0 || !Number.isFinite(current) || current <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((current / max) * 100));
}

export function getOccupancyVariant(percent) {
  if (percent >= 90) return 'danger';
  if (percent >= 70) return 'warning';
  return 'success';
}

export function extractApiError(error, fallback = 'Ocurrió un error al comunicarse con el servidor.') {
  if (!error) return fallback;
  const responseData = error.response?.data;
  if (responseData?.message) {
    return responseData.message;
  }
  if (error.message === 'Network Error') {
    return 'No se pudo conectar con la API backend. Verifica que el servidor esté en ejecución.';
  }
  return error.message || fallback;
}
