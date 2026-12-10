import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { eventosApi } from '../../api/eventosApi';
import { participantesApi } from '../../api/participantesApi';

jest.mock('../../api/eventosApi');
jest.mock('../../api/participantesApi');
jest.mock('../../api/inscripcionesApi');

const initialEventos = [
  {
    id: 1,
    codigo: 'EVT-2026-001',
    titulo: 'Conferencia de React Moderno',
    descripcion: 'Patrones avanzados y diseño de componentes en React.',
    tipo: 'Conferencia',
    modalidad: 'Presencial',
    fecha_inicio: '2026-12-18',
    hora_inicio: '10:00',
    ubicacion: 'Auditorio Central',
    ponente: 'Mg. Roberto Fernández',
    cupo_maximo: 80,
    inscritos_count: 15,
    cupos_disponibles: 65,
    estado: 'Programado',
  },
  {
    id: 2,
    codigo: 'EVT-2026-002',
    titulo: 'Taller Práctico de Testing Frontend',
    descripcion: 'Laboratorio con Jest y React Testing Library.',
    tipo: 'Taller',
    modalidad: 'Virtual',
    fecha_inicio: '2026-12-20',
    hora_inicio: '15:00',
    ubicacion: 'Sala Teams 01',
    ponente: 'Ing. Valeria Mendoza',
    cupo_maximo: 30,
    inscritos_count: 5,
    cupos_disponibles: 25,
    estado: 'Programado',
  },
];

describe('Pruebas de integración y funcionales: Gestión de Eventos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    eventosApi.list.mockResolvedValue({ items: initialEventos, total: 2 });
    participantesApi.list.mockResolvedValue({ items: [], total: 0 });
  });

  test('lista eventos, busca por texto y filtra por tipo llamando a la API REST', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter
        initialEntries={['/eventos']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText('Conferencia de React Moderno')).toBeInTheDocument();
    expect(screen.getByText('Taller Práctico de Testing Frontend')).toBeInTheDocument();

    eventosApi.list.mockResolvedValueOnce({ items: [initialEventos[1]], total: 1 });
    await user.selectOptions(screen.getByLabelText('Tipo'), 'Taller');

    await waitFor(() => {
      expect(eventosApi.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ tipo: 'Taller' })
      );
    });

    eventosApi.list.mockResolvedValueOnce({ items: [initialEventos[1]], total: 1 });
    await user.type(screen.getByLabelText('Búsqueda'), 'Testing');

    await waitFor(() => {
      expect(eventosApi.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ q: 'Testing', tipo: 'Taller' })
      );
    });
  });

  test('permite registrar, actualizar y eliminar un evento completo desde la UI', async () => {
    const user = userEvent.setup();
    const nuevoEvento = {
      id: 3,
      codigo: 'EVT-2026-003',
      titulo: 'Seminario de Accesibilidad Web',
      descripcion: 'Guía práctica de usabilidad y estándares WCAG 2.2.',
      tipo: 'Seminario',
      modalidad: 'Híbrida',
      fecha_inicio: '2026-12-25',
      hora_inicio: '18:00',
      ubicacion: 'Aula Magna',
      ponente: 'Lic. Camila Paredes',
      cupo_maximo: 60,
      inscritos_count: 0,
      cupos_disponibles: 60,
      estado: 'Programado',
    };

    eventosApi.create.mockResolvedValueOnce(nuevoEvento);
    eventosApi.update.mockResolvedValueOnce({
      ...nuevoEvento,
      titulo: 'Seminario Actualizado de UX/UI',
    });
    eventosApi.remove.mockResolvedValueOnce({ message: 'Eliminado', id: 3 });

    render(
      <MemoryRouter
        initialEntries={['/eventos']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    await screen.findByText('Conferencia de React Moderno');

    // 1. Registrar evento
    await user.click(screen.getByRole('button', { name: /Nuevo evento/i }));
    await user.type(screen.getByLabelText(/Código/i), 'EVT-2026-003');
    await user.type(screen.getByLabelText(/Título del evento/i), 'Seminario de Accesibilidad Web');
    await user.selectOptions(screen.getByLabelText(/Tipo \*/i), 'Seminario');
    await user.selectOptions(screen.getByLabelText(/Modalidad \*/i), 'Híbrida');
    await user.type(screen.getByLabelText(/Fecha de inicio/i), '2026-12-25');
    await user.clear(screen.getByLabelText(/Hora de inicio/i));
    await user.type(screen.getByLabelText(/Hora de inicio/i), '18:00');
    await user.clear(screen.getByLabelText(/Cupo máximo/i));
    await user.type(screen.getByLabelText(/Cupo máximo/i), '60');
    await user.type(screen.getByLabelText(/Ubicación/i), 'Aula Magna');
    await user.type(screen.getByLabelText(/Ponente/i), 'Lic. Camila Paredes');
    await user.type(
      screen.getByLabelText(/Descripción/i),
      'Guía práctica de usabilidad y estándares WCAG 2.2.'
    );
    await user.click(screen.getByRole('button', { name: /Registrar evento/i }));

    expect(await screen.findByText('Seminario de Accesibilidad Web')).toBeInTheDocument();

    // 2. Actualizar evento recién creado
    await user.click(
      screen.getByRole('button', { name: /Editar Seminario de Accesibilidad Web/i })
    );
    const tituloInput = screen.getByLabelText(/Título del evento/i);
    await user.clear(tituloInput);
    await user.type(tituloInput, 'Seminario Actualizado de UX/UI');
    await user.click(screen.getByRole('button', { name: /Guardar cambios/i }));

    expect(await screen.findByText('Seminario Actualizado de UX/UI')).toBeInTheDocument();

    // 3. Eliminar evento con confirmación
    await user.click(
      screen.getByRole('button', { name: /Eliminar Seminario Actualizado de UX\/UI/i })
    );
    await user.click(screen.getByRole('button', { name: 'Eliminar evento' }));

    await waitFor(() => {
      expect(screen.queryByText('Seminario Actualizado de UX/UI')).not.toBeInTheDocument();
    });
    expect(eventosApi.remove).toHaveBeenCalledWith(3);
  });
});
