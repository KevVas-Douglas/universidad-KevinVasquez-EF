import axiosClient from '../../api/axiosClient';
import { eventosApi } from '../../api/eventosApi';
import { participantesApi } from '../../api/participantesApi';
import { inscripcionesApi } from '../../api/inscripcionesApi';

jest.mock('../../api/axiosClient', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('Pruebas unitarias de servicios API con Axios', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('eventosApi limpia filtros vacíos y ejecuta CRUD contra /eventos', async () => {
    axiosClient.get.mockResolvedValueOnce({ data: { items: [], total: 0 } });
    await eventosApi.list({ q: 'React', tipo: 'Taller', modalidad: '', estado: null });
    expect(axiosClient.get).toHaveBeenCalledWith('/eventos', {
      params: { q: 'React', tipo: 'Taller' },
    });

    axiosClient.post.mockResolvedValueOnce({ data: { id: 10 } });
    const created = await eventosApi.create({ titulo: 'Nuevo' });
    expect(axiosClient.post).toHaveBeenCalledWith('/eventos', { titulo: 'Nuevo' });
    expect(created.id).toBe(10);

    axiosClient.put.mockResolvedValueOnce({ data: { id: 10, titulo: 'Editado' } });
    await eventosApi.update(10, { titulo: 'Editado' });
    expect(axiosClient.put).toHaveBeenCalledWith('/eventos/10', { titulo: 'Editado' });

    axiosClient.get.mockResolvedValueOnce({ data: { kpis: { total_eventos: 5 } } });
    await eventosApi.getResumen();
    expect(axiosClient.get).toHaveBeenCalledWith('/resumen');

    axiosClient.get.mockResolvedValueOnce({ data: { id: 10, inscritos: [] } });
    await eventosApi.getById(10);
    expect(axiosClient.get).toHaveBeenCalledWith('/eventos/10');

    axiosClient.get.mockResolvedValueOnce({ data: { items: [], total: 0 } });
    await eventosApi.getInscritos(10);
    expect(axiosClient.get).toHaveBeenCalledWith('/eventos/10/inscritos');

    axiosClient.patch.mockResolvedValueOnce({ data: { id: 10, estado: 'En curso' } });
    await eventosApi.patch(10, { estado: 'En curso' });
    expect(axiosClient.patch).toHaveBeenCalledWith('/eventos/10', { estado: 'En curso' });

    axiosClient.delete.mockResolvedValueOnce({ data: { id: 10 } });
    await eventosApi.remove(10);
    expect(axiosClient.delete).toHaveBeenCalledWith('/eventos/10');
  });

  test('participantesApi invoca endpoints REST de /participantes', async () => {
    axiosClient.get.mockResolvedValueOnce({ data: { items: [], total: 0 } });
    await participantesApi.list({ q: 'Ana', tipo: 'Estudiante' });
    expect(axiosClient.get).toHaveBeenCalledWith('/participantes', {
      params: { q: 'Ana', tipo: 'Estudiante' },
    });

    axiosClient.get.mockResolvedValueOnce({ data: { id: 3 } });
    await participantesApi.getById(3);
    expect(axiosClient.get).toHaveBeenCalledWith('/participantes/3');

    axiosClient.post.mockResolvedValueOnce({ data: { id: 3 } });
    await participantesApi.create({ nombres: 'Ana' });
    expect(axiosClient.post).toHaveBeenCalledWith('/participantes', { nombres: 'Ana' });

    axiosClient.put.mockResolvedValueOnce({ data: { id: 3, nombres: 'Ana María' } });
    await participantesApi.update(3, { nombres: 'Ana María' });
    expect(axiosClient.put).toHaveBeenCalledWith('/participantes/3', { nombres: 'Ana María' });

    axiosClient.delete.mockResolvedValueOnce({ data: { id: 3 } });
    await participantesApi.remove(3);
    expect(axiosClient.delete).toHaveBeenCalledWith('/participantes/3');
  });

  test('inscripcionesApi invoca GET, POST, PATCH y DELETE en /inscripciones', async () => {
    axiosClient.get.mockResolvedValueOnce({ data: { items: [], total: 0 } });
    await inscripcionesApi.list({ evento_id: '1', estado: '' });
    expect(axiosClient.get).toHaveBeenCalledWith('/inscripciones', {
      params: { evento_id: '1' },
    });

    axiosClient.post.mockResolvedValueOnce({ data: { id: 8 } });
    await inscripcionesApi.create({ evento_id: 1, participante_id: 2 });
    expect(axiosClient.post).toHaveBeenCalledWith('/inscripciones', {
      evento_id: 1,
      participante_id: 2,
    });

    axiosClient.patch.mockResolvedValueOnce({ data: { id: 8, estado: 'Asistió' } });
    await inscripcionesApi.update(8, { estado: 'Asistió' });
    expect(axiosClient.patch).toHaveBeenCalledWith('/inscripciones/8', { estado: 'Asistió' });

    axiosClient.delete.mockResolvedValueOnce({ data: { id: 8 } });
    await inscripcionesApi.remove(8);
    expect(axiosClient.delete).toHaveBeenCalledWith('/inscripciones/8');
  });
});
