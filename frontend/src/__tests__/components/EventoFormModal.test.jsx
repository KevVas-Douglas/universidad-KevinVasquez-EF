import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EventoFormModal } from '../../components/eventos/EventoFormModal';

describe('Pruebas de componente EventoFormModal', () => {
  test('muestra errores de validación si se envía vacío', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    render(<EventoFormModal show onSubmit={onSubmit} onClose={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: /Registrar evento/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/Ingresa un código/i)).toBeInTheDocument();
    expect(screen.getByText(/El título debe tener al menos 4 caracteres/i)).toBeInTheDocument();
  });

  test('envía payload normalizado al completar el formulario correctamente', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValueOnce({});

    render(<EventoFormModal show onSubmit={onSubmit} onClose={jest.fn()} />);

    await user.type(screen.getByLabelText(/Código/i), 'evt-2026-099');
    await user.type(screen.getByLabelText(/Título del evento/i), 'Taller de Jest');
    await user.selectOptions(screen.getByLabelText(/Tipo/i), 'Taller');
    await user.selectOptions(screen.getByLabelText(/Modalidad/i), 'Virtual');
    await user.type(screen.getByLabelText(/Fecha de inicio/i), '2026-12-28');
    await user.clear(screen.getByLabelText(/Hora de inicio/i));
    await user.type(screen.getByLabelText(/Hora de inicio/i), '15:30');
    await user.clear(screen.getByLabelText(/Cupo máximo/i));
    await user.type(screen.getByLabelText(/Cupo máximo/i), '40');
    await user.type(screen.getByLabelText(/Ubicación/i), 'Sala Zoom 01');
    await user.type(screen.getByLabelText(/Ponente/i), 'Ing. Sofía Castro');
    await user.type(
      screen.getByLabelText(/Descripción/i),
      'Pruebas unitarias y de componentes con Jest y React Testing Library.'
    );

    await user.click(screen.getByRole('button', { name: /Registrar evento/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        codigo: 'EVT-2026-099',
        titulo: 'Taller de Jest',
        tipo: 'Taller',
        modalidad: 'Virtual',
        cupo_maximo: 40,
      })
    );
  });

  test('precarga datos en modo edición y muestra errores del servidor', () => {
    render(
      <EventoFormModal
        show
        initialData={{
          id: 5,
          codigo: 'EVT-2026-005',
          titulo: 'Seminario UX',
          descripcion: 'Principios de diseño centrado en el usuario.',
          tipo: 'Seminario',
          modalidad: 'Híbrida',
          fecha_inicio: '2026-12-22',
          hora_inicio: '18:00',
          ubicacion: 'Auditorio B',
          ponente: 'Lic. Camila Paredes',
          cupo_maximo: 100,
          estado: 'Programado',
        }}
        serverError="El código ya se encuentra registrado."
        onSubmit={jest.fn()}
        onClose={jest.fn()}
      />
    );

    expect(screen.getByText('Actualizar evento académico')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Seminario UX')).toBeInTheDocument();
    expect(screen.getByText('El código ya se encuentra registrado.')).toBeInTheDocument();
  });
});
