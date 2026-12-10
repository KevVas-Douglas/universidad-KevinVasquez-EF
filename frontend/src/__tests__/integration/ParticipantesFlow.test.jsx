import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { eventosApi } from '../../api/eventosApi';
import { participantesApi } from '../../api/participantesApi';

jest.mock('../../api/eventosApi');
jest.mock('../../api/participantesApi');
jest.mock('../../api/inscripcionesApi');

const initialParticipantes = [
  {
    id: 1,
    codigo: 'EST-2026-001',
    nombres: 'Ana Lucía',
    apellidos: 'Quispe Mendoza',
    nombre_completo: 'Ana Lucía Quispe Mendoza',
    correo: 'ana.quispe@universidad.edu.pe',
    tipo: 'Estudiante',
    facultad: 'Ingeniería',
    telefono: '987654321',
    inscripciones_count: 2,
  },
];

describe('Pruebas de integración y funcionales: Gestión de Participantes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    participantesApi.list.mockResolvedValue({ items: initialParticipantes, total: 1 });
    eventosApi.list.mockResolvedValue({ items: [], total: 0 });
  });

  test('registra un nuevo participante, maneja conflicto 409 y permite eliminarlo', async () => {
    const user = userEvent.setup();
    const creado = {
      id: 2,
      codigo: 'DOC-2026-009',
      nombres: 'Jorge',
      apellidos: 'Salazar Cruz',
      nombre_completo: 'Jorge Salazar Cruz',
      correo: 'jorge.salazar@universidad.edu.pe',
      tipo: 'Docente',
      facultad: 'Ingeniería',
      telefono: '991223344',
      inscripciones_count: 0,
    };

    // Primer intento falla con 409 (correo duplicado), segundo tiene éxito
    participantesApi.create
      .mockRejectedValueOnce({
        response: { data: { message: 'Ya existe un participante con ese correo.' } },
      })
      .mockResolvedValueOnce(creado);
    participantesApi.remove.mockResolvedValueOnce({ message: 'Eliminado', id: 2 });

    render(
      <MemoryRouter
        initialEntries={['/participantes']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText('Ana Lucía Quispe Mendoza')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Nuevo participante/i }));
    await user.type(screen.getByLabelText(/Código institucional/i), 'DOC-2026-009');
    await user.selectOptions(screen.getByLabelText(/Rol universitario/i), 'Docente');
    await user.type(screen.getByLabelText(/Nombres/i), 'Jorge');
    await user.type(screen.getByLabelText(/Apellidos/i), 'Salazar Cruz');
    await user.type(
      screen.getByLabelText(/Correo institucional/i),
      'ana.quispe@universidad.edu.pe'
    );
    await user.click(screen.getByRole('button', { name: /Registrar participante/i }));

    expect(
      await screen.findByText('Ya existe un participante con ese correo.')
    ).toBeInTheDocument();

    const correoInput = screen.getByLabelText(/Correo institucional/i);
    await user.clear(correoInput);
    await user.type(correoInput, 'jorge.salazar@universidad.edu.pe');
    await user.click(screen.getByRole('button', { name: /Registrar participante/i }));

    expect(await screen.findByText('Jorge Salazar Cruz')).toBeInTheDocument();

    // Eliminar participante
    await user.click(screen.getByRole('button', { name: /Eliminar a Jorge Salazar Cruz/i }));
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => {
      expect(screen.queryByText('Jorge Salazar Cruz')).not.toBeInTheDocument();
    });
  });
});
