import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InscripcionFormModal } from '../../components/inscripciones/InscripcionFormModal';

const eventosMock = [
  {
    id: 1,
    codigo: 'EVT-01',
    titulo: 'Taller de React',
    estado: 'Programado',
    cupos_disponibles: 5,
  },
  {
    id: 2,
    codigo: 'EVT-02',
    titulo: 'Evento Lleno',
    estado: 'Programado',
    cupos_disponibles: 0,
  },
  {
    id: 3,
    codigo: 'EVT-03',
    titulo: 'Evento Cancelado',
    estado: 'Cancelado',
    cupos_disponibles: 10,
  },
];

const participantesMock = [
  { id: 10, codigo: 'EST-01', nombre_completo: 'Ana Quispe', tipo: 'Estudiante' },
];

describe('Pruebas de componente InscripcionFormModal', () => {
  test('oculta eventos cancelados, deshabilita eventos sin cupo y registra inscripción válida', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValueOnce({});

    render(
      <InscripcionFormModal
        show
        eventos={eventosMock}
        participantes={participantesMock}
        onSubmit={onSubmit}
        onClose={jest.fn()}
      />
    );

    expect(screen.queryByText(/Evento Cancelado/)).not.toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Evento Lleno/ })).toBeDisabled();

    await user.selectOptions(screen.getByLabelText(/Evento académico/i), '1');
    await user.selectOptions(screen.getByLabelText(/Participante/i), '10');
    await user.type(screen.getByLabelText(/Observaciones/i), 'Asistencia presencial');

    await user.click(screen.getByRole('button', { name: /Confirmar inscripción/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      evento_id: 1,
      participante_id: 10,
      observaciones: 'Asistencia presencial',
    });
  });
});
