import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { SearchFilterBar } from '../../components/common/SearchFilterBar';

describe('Pruebas de componentes comunes reutilizables', () => {
  test('StatCard renderiza título, valor y subtítulo', () => {
    render(
      <StatCard
        title="Eventos activos"
        value={12}
        subtitle="Periodo 2026"
        icon="bi-calendar-event"
      />
    );
    expect(screen.getByText('Eventos activos')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Periodo 2026')).toBeInTheDocument();
  });

  test('StatusBadge renderiza variantes estándar y personalizada (Taller)', () => {
    const { rerender } = render(<StatusBadge value="Programado" />);
    expect(screen.getByText('Programado')).toHaveClass('bg-primary');

    rerender(<StatusBadge value="Taller" />);
    expect(screen.getByText('Taller')).toHaveStyle({ backgroundColor: '#0d9488' });
  });

  test('LoadingSpinner y EmptyState comunican estados visuales correctamente', () => {
    render(
      <>
        <LoadingSpinner message="Consultando servidor..." />
        <EmptyState title="Sin datos" description="Intenta otra búsqueda." />
      </>
    );
    expect(screen.getByRole('status')).toHaveTextContent('Consultando servidor...');
    expect(screen.getByText('Sin datos')).toBeInTheDocument();
    expect(screen.getByText('Intenta otra búsqueda.')).toBeInTheDocument();
  });

  test('ConfirmModal dispara onConfirm y onCancel al interactuar', async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const onCancel = jest.fn();

    render(
      <ConfirmModal
        show
        title="Eliminar registro"
        message="¿Deseas continuar?"
        confirmLabel="Sí, eliminar"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    expect(screen.getByText('¿Deseas continuar?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  test('SearchFilterBar emite cambios de búsqueda, filtro y limpieza', async () => {
    const user = userEvent.setup();
    const onSearchChange = jest.fn();
    const onTipoChange = jest.fn();
    const onClear = jest.fn();

    render(
      <SearchFilterBar
        searchValue="React"
        onSearchChange={onSearchChange}
        hasActiveFilters
        onClear={onClear}
        filters={[
          {
            name: 'tipo',
            label: 'Tipo',
            value: '',
            onChange: onTipoChange,
            options: ['Conferencia', 'Taller'],
          },
        ]}
      />
    );

    await user.type(screen.getByLabelText('Búsqueda'), '!');
    expect(onSearchChange).toHaveBeenCalled();

    await user.selectOptions(screen.getByLabelText('Tipo'), 'Taller');
    expect(onTipoChange).toHaveBeenCalledWith('Taller');

    await user.click(screen.getByRole('button', { name: /Limpiar/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
