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

function addProduct(name, quantity = '1') {
  fireEvent.change(screen.getByLabelText('Producto'), {
    target: { value: name }
  });
  fireEvent.change(screen.getByLabelText('Cantidad'), {
    target: { value: quantity }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));
}

describe('Pantalla de la lista de la compra', () => {
  it('muestra el formulario y los productos de ejemplo', () => {
    render(<ShoppingListPage />);

    expect(screen.getByRole('heading', { name: 'Lista de la compra' })).toBeTruthy();
    expect(screen.getByLabelText('Producto')).toBeTruthy();
    expect(screen.getByLabelText('Cantidad')).toBeTruthy();
    expect(screen.getByText('Leche entera')).toBeTruthy();
    expect(screen.getByText('Pan de molde')).toBeTruthy();
  });

  it('añade un producto con nombre y cantidad', () => {
    render(<ShoppingListPage />);

    addProduct('Arroz', '7');

    expect(screen.getByText('Arroz')).toBeTruthy();
    expect(screen.getByText('Cantidad: 7')).toBeTruthy();
  });

  it('muestra un error si el nombre está vacío', () => {
    render(<ShoppingListPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));

    expect(screen.getByRole('alert').textContent).toBe(
      'El nombre del producto es obligatorio.'
    );
  });

  it('muestra un error si la cantidad no es un entero mayor que 0', () => {
    render(<ShoppingListPage />);

    addProduct('Arroz', '0');

    expect(screen.getByRole('alert').textContent).toBe(
      'La cantidad debe ser un número entero mayor que 0.'
    );
  });

  it('cambia un producto de pendiente a comprado', () => {
    render(<ShoppingListPage />);

    const item = screen.getByText('Leche entera').closest('li');
    fireEvent.click(within(item).getByRole('checkbox'));

    expect(within(item).getByText('Comprado')).toBeTruthy();
  });

  it('elimina un producto de la lista', () => {
    render(<ShoppingListPage />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Eliminar Leche entera' })
    );

    expect(screen.queryByText('Leche entera')).toBeNull();
  });

  it('muestra el estado vacío al eliminar todos los productos', () => {
    render(<ShoppingListPage />);

    ['Leche entera', 'Pan de molde', 'Tomates'].forEach((name) => {
      fireEvent.click(screen.getByRole('button', { name: `Eliminar ${name}` }));
    });

    expect(screen.getByText(/Tu lista está vacía/)).toBeTruthy();
  });
  it ('muestra un error si el nombre solo tiene espacios', () => {
    render(<ShoppingListPage />)
    addProduct(' ', '2');
    expect(screen.getByRole('alert').textContent).toBe('El nombre del producto es obligatorio.');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
  it ('muestra un error si la cantidad es decimal', () => {
    render(<ShoppingListPage/>)
    addProduct('Arroz', '1.5');
    
    
    expect(screen.queryByText('Arroz')).toBeNull();
    expect(screen.getByRole('alert').textContent).toBe(
          'La cantidad debe ser un número entero mayor que 0.'
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  })
});
