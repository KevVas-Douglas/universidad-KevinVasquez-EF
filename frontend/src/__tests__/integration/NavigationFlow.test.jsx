import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { eventosApi } from '../../api/eventosApi';
import { participantesApi } from '../../api/participantesApi';
import { inscripcionesApi } from '../../api/inscripcionesApi';

jest.mock('../../api/eventosApi');
jest.mock('../../api/participantesApi');
jest.mock('../../api/inscripcionesApi');

const routerFuture = { v7_startTransition: true, v7_relativeSplatPath: true };

describe('Pruebas funcionales de navegación y Dashboard con React Router', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    eventosApi.getResumen.mockResolvedValue({
      kpis: {
        total_eventos: 5,
        eventos_activos: 4,
        total_participantes: 12,
        total_inscripciones: 18,
        tasa_ocupacion: 42.5,
      },
      distribucion: {},
      proximos_eventos: [
        {
          id: 1,
          codigo: 'EVT-2026-001',
          titulo: 'Conferencia Inaugural',
          tipo: 'Conferencia',
          modalidad: 'Presencial',
          estado: 'Programado',
          fecha_inicio: '2026-12-18',
          hora_inicio: '10:00',
          ubicacion: 'Auditorio Central',
          cupo_maximo: 80,
          inscritos_count: 20,
          cupos_disponibles: 60,
        },
      ],
      ultimas_inscripciones: [
        {
          id: 99,
          estado: 'Inscrito',
          fecha_inscripcion: '2026-12-10T15:00:00Z',
          participante: { nombre_completo: 'Ana Lucía Quispe' },
          evento: { titulo: 'Conferencia Inaugural' },
        },
      ],
    });
    eventosApi.list.mockResolvedValue({ items: [], total: 0 });
    participantesApi.list.mockResolvedValue({ items: [], total: 0 });
    inscripcionesApi.list.mockResolvedValue({ items: [], total: 0 });
  });

  test('renderiza el Dashboard con KPIs y navega entre Eventos, Participantes e Inscripciones', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']} future={routerFuture}>
        <App />
      </MemoryRouter>
    );

    expect(
      await screen.findByText('Panel de Gestión de Eventos Universitarios')
    ).toBeInTheDocument();
    expect(screen.getByText('42.5%')).toBeInTheDocument();
    expect(screen.getByText('Ana Lucía Quispe')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Eventos' }));
    expect(
      await screen.findByText('Gestión de Eventos Académicos')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Participantes' }));
    expect(await screen.findByText('Gestión de Participantes')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Inscripciones' }));
    expect(
      await screen.findByText('Inscripciones y Consulta de Inscritos')
    ).toBeInTheDocument();
  });

  test('muestra vista 404 para rutas inexistentes', () => {
    render(
      <MemoryRouter initialEntries={['/ruta-inexistente']} future={routerFuture}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/Página no encontrada \(404\)/i)).toBeInTheDocument();
  });
});
