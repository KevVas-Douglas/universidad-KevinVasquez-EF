import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { eventosApi } from '../../api/eventosApi';
import { participantesApi } from '../../api/participantesApi';
import { inscripcionesApi } from '../../api/inscripcionesApi';

jest.mock('../../api/eventosApi');
jest.mock('../../api/participantesApi');
jest.mock('../../api/inscripcionesApi');

const eventoSample = {
  id: 1,
  codigo: 'EVT-2026-001',
  titulo: 'Conferencia de React',
  descripcion: 'Conferencia principal sobre frameworks frontend modernos.',
  tipo: 'Conferencia',
  modalidad: 'Presencial',
  fecha_inicio: '2026-12-18',
  hora_inicio: '10:00',
  ubicacion: 'Auditorio Central',
  ponente: 'Mg. Roberto Fernández',
  cupo_maximo: 50,
  inscritos_count: 1,
  cupos_disponibles: 49,
  estado: 'Programado',
};

const participanteSample = {
  id: 10,
  codigo: 'EST-2026-001',
  nombres: 'Kevin Douglas',
  apellidos: 'Vásquez Palma',
  nombre_completo: 'Kevin Douglas Vásquez Palma',
  correo: 'kevin.vasquez@universidad.edu.pe',
  tipo: 'Estudiante',
  facultad: 'Ingeniería',
  inscripciones_count: 1,
};

const inscripcionSample = {
  id: 100,
  evento_id: 1,
  participante_id: 10,
  estado: 'Inscrito',
  observaciones: 'Asistencia presencial',
  fecha_inscripcion: '2026-12-10T16:00:00Z',
  evento: eventoSample,
  participante: participanteSample,
};

describe('Pruebas de integración y funcionales: Inscripciones y Consulta de Inscritos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    eventosApi.list.mockResolvedValue({ items: [eventoSample], total: 1 });
    participantesApi.list.mockResolvedValue({ items: [participanteSample], total: 1 });
  });

  test('inscribe un participante desde /inscripciones y actualiza su estado de asistencia', async () => {
    const user = userEvent.setup();
    inscripcionesApi.list.mockResolvedValue({ items: [], total: 0 });
    inscripcionesApi.create.mockResolvedValueOnce(inscripcionSample);
    inscripcionesApi.update.mockResolvedValueOnce({
      ...inscripcionSample,
      estado: 'Asistió',
    });

    render(
      <MemoryRouter
        initialEntries={['/inscripciones']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText('No hay inscripciones registradas')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Nueva inscripción/i }));
    await user.selectOptions(screen.getByLabelText(/Evento académico/i), '1');
    await user.selectOptions(screen.getByLabelText(/Participante/i), '10');
    await user.type(screen.getByLabelText(/Observaciones/i), 'Asistencia presencial');
    await user.click(screen.getByRole('button', { name: /Confirmar inscripción/i }));

    expect(await screen.findByText('Kevin Douglas Vásquez Palma')).toBeInTheDocument();

    // Cambiar estado a Asistió
    const estadoSelect = screen.getByLabelText(
      /Estado de inscripción de Kevin Douglas Vásquez Palma/i
    );
    await user.selectOptions(estadoSelect, 'Asistió');

    await waitFor(() => {
      expect(inscripcionesApi.update).toHaveBeenCalledWith(100, { estado: 'Asistió' });
    });
  });

  test('consulta los inscritos en el detalle de evento /eventos/1 y permite eliminar una inscripción', async () => {
    const user = userEvent.setup();
    eventosApi.getById
      .mockResolvedValueOnce({
        ...eventoSample,
        inscritos: [inscripcionSample],
      })
      .mockResolvedValueOnce({
        ...eventoSample,
        inscritos_count: 0,
        cupos_disponibles: 50,
        inscritos: [],
      });
    inscripcionesApi.remove.mockResolvedValueOnce({ message: 'Eliminada', id: 100 });

    render(
      <MemoryRouter
        initialEntries={['/eventos/1']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText('Conferencia de React')).toBeInTheDocument();
    expect(screen.getByText('Participantes inscritos (1)')).toBeInTheDocument();
    expect(screen.getByText('Kevin Douglas Vásquez Palma')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: /Eliminar inscripción de Kevin Douglas Vásquez Palma/i,
      })
    );
    await user.click(screen.getByRole('button', { name: 'Eliminar inscripción' }));

    expect(await screen.findByText('Sin participantes inscritos')).toBeInTheDocument();
    expect(inscripcionesApi.remove).toHaveBeenCalledWith(100);
  });
});
