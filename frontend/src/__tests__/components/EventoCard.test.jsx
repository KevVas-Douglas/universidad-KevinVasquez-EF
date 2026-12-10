import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { EventoCard } from '../../components/eventos/EventoCard';

const baseEvento = {
  id: 1,
  codigo: 'EVT-2026-001',
  titulo: 'Conferencia de React Avanzado',
  descripcion: 'Arquitectura frontend escalable y pruebas automatizadas.',
  tipo: 'Conferencia',
  modalidad: 'Presencial',
  fecha_inicio: '2026-12-18',
  hora_inicio: '10:00',
  ubicacion: 'Auditorio Central',
  ponente: 'Mg. Roberto Fernández',
  cupo_maximo: 50,
  inscritos_count: 10,
  cupos_disponibles: 40,
  estado: 'Programado',
};

const routerFuture = { v7_startTransition: true, v7_relativeSplatPath: true };

describe('Pruebas de componente EventoCard', () => {
  test('muestra datos del evento y dispara acciones Editar, Eliminar e Inscribir', async () => {
    const user = userEvent.setup();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const onInscribir = jest.fn();

    render(
      <MemoryRouter future={routerFuture}>
        <EventoCard
          evento={baseEvento}
          onEdit={onEdit}
          onDelete={onDelete}
          onInscribir={onInscribir}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Conferencia de React Avanzado')).toBeInTheDocument();
    expect(screen.getByText('EVT-2026-001')).toBeInTheDocument();
    expect(screen.getByText(/18\/12\/2026 — 10:00 h/)).toBeInTheDocument();
    expect(screen.getByText('Inscritos: 10 / 50')).toBeInTheDocument();
    expect(screen.getByText('40 disponibles')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Inscribir en Conferencia/i }));
    expect(onInscribir).toHaveBeenCalledWith(baseEvento);

    await user.click(screen.getByRole('button', { name: /Editar Conferencia/i }));
    expect(onEdit).toHaveBeenCalledWith(baseEvento);

    await user.click(screen.getByRole('button', { name: /Eliminar Conferencia/i }));
    expect(onDelete).toHaveBeenCalledWith(baseEvento);
  });

  test('deshabilita botón Inscribir cuando no hay cupos o el evento está Cancelado', () => {
    const eventoLleno = {
      ...baseEvento,
      inscritos_count: 50,
      cupos_disponibles: 0,
    };

    const { rerender } = render(
      <MemoryRouter future={routerFuture}>
        <EventoCard evento={eventoLleno} onInscribir={jest.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText('Sin cupos')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Inscribir en Conferencia/i })
    ).toBeDisabled();

    rerender(
      <MemoryRouter future={routerFuture}>
        <EventoCard
          evento={{ ...baseEvento, estado: 'Cancelado' }}
          onInscribir={jest.fn()}
        />
      </MemoryRouter>
    );
    expect(
      screen.getByRole('button', { name: /Inscribir en Conferencia/i })
    ).toBeDisabled();
  });
});
