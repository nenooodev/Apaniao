import { describe, it, expect, afterEach } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within
} from '@testing-library/react';
import ShoppingListPage from '../src/pages/ShoppingList.jsx';

afterEach(cleanup);

function openSheet() {
  fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));
}

function addProduct(name, quantity = '') {
  openSheet();
  fireEvent.change(screen.getByLabelText('Producto'), {
    target: { value: name }
  });
  fireEvent.change(screen.getByLabelText('Cantidad'), {
    target: { value: quantity }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Añadir producto' }));
}

describe('Pantalla de la lista de la compra', () => {
  it('muestra la cabecera, el banner y el estado vacío', () => {
    render(<ShoppingListPage />);

    expect(
      screen.getByRole('heading', { name: 'Lista de la compra' })
    ).toBeTruthy();
    expect(screen.getByText('Tu lista está vacía.')).toBeTruthy();
    expect(
      screen.getByText(/Añade tu primer producto para empezar/)
    ).toBeTruthy();
    expect(
      screen.getByRole('navigation', { name: 'Navegación principal' })
    ).toBeTruthy();
  });

  it('abre la hoja de añadir y la cierra con Escape', () => {
    render(<ShoppingListPage />);

    openSheet();

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByLabelText('Producto')).toBeTruthy();
    expect(screen.getByLabelText('Cantidad')).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('añade un producto en la sección Despensa y básicos', () => {
    render(<ShoppingListPage />);

    addProduct('Arroz', '2 kg');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(
      screen.getByRole('heading', { name: 'Despensa y básicos' })
    ).toBeTruthy();
    expect(screen.getByText('Arroz')).toBeTruthy();
    expect(screen.getByText('2 kg')).toBeTruthy();
    expect(screen.getByText('Añadido ahora')).toBeTruthy();
    expect(screen.getByText('Te falta 1 cosa para la semana')).toBeTruthy();
  });

  it('usa 1 ud cuando no se indica cantidad', () => {
    render(<ShoppingListPage />);

    addProduct('Sal');

    const item = screen.getByText('Sal').closest('li');
    expect(within(item).getByText('1 ud')).toBeTruthy();
  });

  it('muestra un error si el nombre está vacío', () => {
    render(<ShoppingListPage />);

    addProduct('   ', '2');

    expect(screen.getByRole('alert').textContent).toBe(
      'El nombre del producto es obligatorio.'
    );
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('cambia un producto de pendiente a comprado', () => {
    render(<ShoppingListPage />);

    addProduct('Arroz', '2 kg');

    const item = screen.getByText('Arroz').closest('li');
    fireEvent.click(
      within(item).getByRole('button', { name: 'Marcar Arroz como comprado' })
    );

    expect(item.className).toContain('shopping-item--bought');
    expect(
      within(item).getByRole('button', { name: 'Marcar Arroz como pendiente' })
    ).toBeTruthy();
    expect(
      screen.getByText('¡Compra completada! Todo en el carrito.')
    ).toBeTruthy();
  });

  it('elimina un producto y vuelve al estado vacío', () => {
    render(<ShoppingListPage />);

    addProduct('Arroz', '2 kg');

    fireEvent.click(
      screen.getByRole('button', { name: 'Eliminar Arroz' })
    );

    expect(screen.queryByText('Arroz')).toBeNull();
    expect(screen.queryByRole('listitem')).toBeNull();
    expect(screen.getByText('Tu lista está vacía.')).toBeTruthy();
  });
});
