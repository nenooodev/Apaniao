import { describe, it, expect, afterEach } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within
} from '@testing-library/react';
import Home from '../src/pages/Home.jsx';

afterEach(cleanup);

function openSheet() {
  fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));
}

describe('Pantalla de inicio', () => {
  it('muestra el saludo, la comida de hoy y los avisos', () => {
    render(<Home />);

    expect(
      screen.getByRole('heading', { name: 'Hola, Lucía' })
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Para hoy' })).toBeTruthy();
    expect(screen.getByText('Pollo al limón con arroz')).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Avisos de descongelación' })
    ).toBeTruthy();
    expect(screen.getByText('¡Saca el pollo del congelador!')).toBeTruthy();
  });

  it('incluye la pestaña Compra con bolsa en la barra inferior', () => {
    render(<Home />);

    const nav = screen.getByRole('navigation', {
      name: 'Navegación principal'
    });
    const compra = within(nav).getByRole('link', { name: 'Compra' });

    expect(compra.getAttribute('href')).toBe('/lista-compra');
    expect(within(compra).getByText('shopping_bag')).toBeTruthy();
  });

  it('marca el aviso de descongelación como resuelto', () => {
    render(<Home />);

    fireEvent.click(screen.getByRole('button', { name: 'Ya lo saqué' }));

    expect(screen.getByText('Pollo pasado a la nevera')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Pasado a nevera' }).disabled
    ).toBe(true);
    expect(screen.getByText('0')).toBeTruthy();
  });

  it('abre la hoja y añade un tupper', () => {
    render(<Home />);

    openSheet();
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Nombre del plato'), {
      target: { value: 'Arroz con verduras' }
    });
    fireEvent.change(screen.getByLabelText('Estado'), {
      target: { value: 'frozen' }
    });
    fireEvent.change(screen.getByLabelText('Raciones'), {
      target: { value: '4' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar tupper' }));

    expect(screen.queryByRole('dialog')).toBeNull();

    const item = screen.getByText('Arroz con verduras').closest('article');
    expect(within(item).getByText('Hoy · 4 raciones')).toBeTruthy();
    expect(within(item).getByText('Congelado')).toBeTruthy();
  });

  it('muestra un error si el plato no tiene nombre', () => {
    render(<Home />);

    openSheet();
    fireEvent.click(screen.getByRole('button', { name: 'Guardar tupper' }));

    expect(screen.getByRole('alert').textContent).toBe(
      'El nombre del plato es obligatorio.'
    );
    expect(screen.getByRole('dialog')).toBeTruthy();
  });
});
