import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ParticipanteFormModal } from '../../components/participantes/ParticipanteFormModal';

describe('Pruebas de componente ParticipanteFormModal', () => {
  test('valida correo inválido y campos vacíos antes de enviar', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    render(<ParticipanteFormModal show onSubmit={onSubmit} onClose={jest.fn()} />);

    await user.type(screen.getByLabelText(/Correo institucional/i), 'correo-invalido');
    await user.click(screen.getByRole('button', { name: /Registrar participante/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/correo electrónico válido/i)).toBeInTheDocument();
  });

  test('envía participante normalizado cuando el formulario es válido', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValueOnce({});

    render(<ParticipanteFormModal show onSubmit={onSubmit} onClose={jest.fn()} />);

    await user.type(screen.getByLabelText(/Código institucional/i), 'doc-2026-012');
    await user.selectOptions(screen.getByLabelText(/Rol universitario/i), 'Docente');
    await user.type(screen.getByLabelText(/Nombres/i), 'Ricardo');
    await user.type(screen.getByLabelText(/Apellidos/i), 'Paredes Soto');
    await user.type(
      screen.getByLabelText(/Correo institucional/i),
      'RICARDO.PAREDES@universidad.edu.pe'
    );
    await user.type(screen.getByLabelText(/Teléfono/i), '988123456');

    await user.click(screen.getByRole('button', { name: /Registrar participante/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        codigo: 'DOC-2026-012',
        tipo: 'Docente',
        nombres: 'Ricardo',
        apellidos: 'Paredes Soto',
        correo: 'ricardo.paredes@universidad.edu.pe',
      })
    );
  });
});
