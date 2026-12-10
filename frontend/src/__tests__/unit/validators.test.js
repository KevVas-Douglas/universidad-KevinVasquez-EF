import {
  validateEventoForm,
  validateInscripcionForm,
  validateParticipanteForm,
} from '../../utils/validators';

describe('Pruebas unitarias de validadores de formularios', () => {
  test('validateEventoForm acepta un evento válido sin errores', () => {
    const errors = validateEventoForm({
      codigo: 'EVT-2026-010',
      titulo: 'Seminario de Pruebas Frontend',
      descripcion: 'Taller completo sobre estrategias de testing con Jest y RTL.',
      tipo: 'Seminario',
      modalidad: 'Virtual',
      fecha_inicio: '2026-12-20',
      hora_inicio: '14:30',
      ubicacion: 'Sala Zoom 02',
      ponente: 'Ing. Laura Morales',
      cupo_maximo: 60,
      estado: 'Programado',
    });
    expect(errors).toEqual({});
  });

  test('validateEventoForm detecta campos vacíos, fecha/hora inválidas y cupo fuera de rango', () => {
    const errors = validateEventoForm({
      codigo: 'A',
      titulo: 'Hi',
      descripcion: 'Corta',
      tipo: 'Otro',
      modalidad: 'Ninguna',
      fecha_inicio: '20/12/2026',
      hora_inicio: '25:99',
      ubicacion: '',
      ponente: 'A',
      cupo_maximo: 0,
      estado: 'Desconocido',
    });

    expect(errors.codigo).toBeDefined();
    expect(errors.titulo).toBeDefined();
    expect(errors.descripcion).toBeDefined();
    expect(errors.tipo).toBeDefined();
    expect(errors.modalidad).toBeDefined();
    expect(errors.fecha_inicio).toBeDefined();
    expect(errors.hora_inicio).toBeDefined();
    expect(errors.ubicacion).toBeDefined();
    expect(errors.ponente).toBeDefined();
    expect(errors.cupo_maximo).toBeDefined();
    expect(errors.estado).toBeDefined();
  });

  test('validateParticipanteForm valida datos correctos y rechaza correo inválido', () => {
    const valid = validateParticipanteForm({
      codigo: 'EST-2026-050',
      nombres: 'María Elena',
      apellidos: 'Castro Ríos',
      correo: 'maria.castro@universidad.edu.pe',
      tipo: 'Estudiante',
      facultad: 'Ingeniería',
    });
    expect(valid).toEqual({});

    const invalid = validateParticipanteForm({
      codigo: 'E',
      nombres: 'M',
      apellidos: '',
      correo: 'no-es-correo',
      tipo: 'Externo',
      facultad: 'IT',
    });
    expect(Object.keys(invalid)).toEqual(
      expect.arrayContaining(['codigo', 'nombres', 'apellidos', 'correo', 'tipo', 'facultad'])
    );
  });

  test('validateInscripcionForm exige evento_id y participante_id y limita observaciones', () => {
    const missing = validateInscripcionForm({
      evento_id: '',
      participante_id: '',
      observaciones: 'x'.repeat(251),
    });
    expect(missing.evento_id).toBeDefined();
    expect(missing.participante_id).toBeDefined();
    expect(missing.observaciones).toBeDefined();

    const valid = validateInscripcionForm({
      evento_id: '1',
      participante_id: '2',
      observaciones: 'Confirmado',
    });
    expect(valid).toEqual({});
  });
});
