import {
  calculateOccupancyPercent,
  extractApiError,
  formatFecha,
  formatFechaHora,
  getOccupancyVariant,
} from '../../utils/formatters';

describe('Pruebas unitarias de utilidades de formateo', () => {
  test('formatFecha convierte ISO YYYY-MM-DD a DD/MM/YYYY', () => {
    expect(formatFecha('2026-12-18')).toBe('18/12/2026');
    expect(formatFecha('')).toBe('Sin fecha');
    expect(formatFecha('formato-libre')).toBe('formato-libre');
  });

  test('formatFechaHora formatea timestamps válidos y maneja valores vacíos', () => {
    expect(formatFechaHora(null)).toBe('—');
    expect(formatFechaHora('fecha-invalida')).toBe('fecha-invalida');
    expect(formatFechaHora('2026-12-10T15:30:00Z')).toMatch(/2026/);
  });

  test('calculateOccupancyPercent y getOccupancyVariant evalúan umbrales correctamente', () => {
    expect(calculateOccupancyPercent(0, 50)).toBe(0);
    expect(calculateOccupancyPercent(10, 0)).toBe(0);
    expect(calculateOccupancyPercent(25, 50)).toBe(50);
    expect(calculateOccupancyPercent(80, 50)).toBe(100);

    expect(getOccupancyVariant(40)).toBe('success');
    expect(getOccupancyVariant(75)).toBe('warning');
    expect(getOccupancyVariant(95)).toBe('danger');
  });

  test('extractApiError prioriza mensaje de la API y maneja errores de red', () => {
    expect(
      extractApiError({ response: { data: { message: 'Código duplicado' } } })
    ).toBe('Código duplicado');
    expect(extractApiError({ message: 'Network Error' })).toMatch(
      /No se pudo conectar con la API backend/i
    );
    expect(extractApiError(null, 'Error genérico')).toBe('Error genérico');
  });
});
