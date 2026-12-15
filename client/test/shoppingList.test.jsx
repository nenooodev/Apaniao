import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
  within,
  waitFor
} from '@testing-library/react';
import ShoppingListPage from '../src/pages/ShoppingList.jsx';
import { useAuthStore } from '../src/store/authStore.js';
import {
  readOfflineList,
  rememberOnlineUser,
  saveOfflineList
} from '../src/store/offlineShoppingList.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  useAuthStore.setState({ user: null });
});

function respuesta(cuerpo, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => cuerpo
  };
}

function simularGet(productos = []) {
  const fetchMock = vi.fn().mockResolvedValue(respuesta({ productos }));

  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}

async function renderLista(productos = []) {
  const fetchMock = simularGet(productos);

  render(<ShoppingListPage />);
  await waitFor(() => expect(screen.queryByRole('status')).toBeNull());

  return fetchMock;
}

const LECHE = {
  _id: 'a1',
  nombre: 'Leche',
  cantidad: 2,
  unidad: 'l',
  comprado: false
};

const ANA = { id: 'ana', nombre: 'Ana', rol: 'user' };
const MANU = { id: 'manu', nombre: 'Manu', rol: 'user' };

function memoryStorage() {
  const entries = new Map();
  return {
    get length() { return entries.size; },
    key(index) { return [...entries.keys()][index] ?? null; },
    getItem(key) { return entries.get(key) ?? null; },
    setItem(key, value) { entries.set(key, String(value)); },
    removeItem(key) { entries.delete(key); },
    clear() { entries.clear(); }
  };
}

function usarCuenta(user = ANA) {
  vi.stubGlobal('localStorage', memoryStorage());
  rememberOnlineUser(user);
  useAuthStore.setState({ user });
}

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

function openDeleteDialog(nombre) {
  fireEvent.click(screen.getByRole('button', { name: `Eliminar ${nombre}` }));
  return screen.getByRole('dialog');
}

describe('Pantalla de la lista de la compra', () => {
  it('guarda online la lista personal y permite recuperarla sin red solo para leerla', async () => {
    usarCuenta();
    await renderLista([LECHE]);
    await waitFor(() => expect(readOfflineList(ANA.id)?.products[0]?.name).toBe('Leche'));
    cleanup();

    const fetchMock = vi.fn().mockRejectedValue(new TypeError('offline'));
    vi.stubGlobal('fetch', fetchMock);
    render(<ShoppingListPage />);

    expect(await screen.findByText('Leche')).toBeTruthy();
    expect(screen.getByText(/copia sin conexión.*desactualizada/i)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Añadir' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Marcar Leche/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Eliminar Leche' })).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('avisa sin inventar productos cuando falla la red y no existe copia previa', async () => {
    usarCuenta();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    render(<ShoppingListPage />);

    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent', expect.stringContaining('Sin conexión y sin lista guardada')
    );
    expect(screen.queryByText('Tu lista está vacía.')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Añadir' })).toBeNull();
  });

  it.each([401, 500])('no muestra la copia ante un error HTTP %i', async (status) => {
    usarCuenta();
    saveOfflineList(ANA.id, [{ id: 'a1', name: 'Leche', quantity: '2 l', category: 'frescos' }]);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      respuesta({ error: status === 401 ? 'No autenticado' : 'Fallo interno' }, status)
    ));
    render(<ShoppingListPage />);

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByText('Leche')).toBeNull();
    expect(screen.queryByText(/copia sin conexión/i)).toBeNull();
  });

  it('no muestra productos de una cuenta anterior al cambiar de usuario', async () => {
    usarCuenta();
    const fetchMock = await renderLista([LECHE]);
    fetchMock.mockResolvedValueOnce(respuesta({ productos: [] }));

    act(() => {
      rememberOnlineUser(MANU);
      useAuthStore.setState({ user: MANU });
    });

    expect(screen.queryByText('Leche')).toBeNull();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(readOfflineList(ANA.id)).toBeNull();
  });

  it('muestra la cabecera, el banner y el estado vacío', async () => {
    await renderLista();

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

  it('pide la lista a la API y pinta los productos del servidor', async () => {
    const fetchMock = await renderLista([
      LECHE,
      { _id: 'a2', nombre: 'Arroz', cantidad: 1, unidad: 'kg', comprado: false }
    ]);

    expect(fetchMock).toHaveBeenCalledWith('/api/lista-compra', { credentials: 'include' });
    expect(screen.getByText('Leche')).toBeTruthy();
    expect(screen.getByText('2 l')).toBeTruthy();
    expect(screen.getByText('Arroz')).toBeTruthy();
    expect(screen.getByText('1 kg')).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Frescos y nevera' })
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Despensa y básicos' })
    ).toBeTruthy();
    expect(screen.getByText('Te faltan 2 cosas para la semana')).toBeTruthy();
  });

  it('muestra un error si no se puede conectar y permite reintentar', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('sin red'))
      .mockResolvedValueOnce(respuesta({ productos: [LECHE] }));

    vi.stubGlobal('fetch', fetchMock);
    render(<ShoppingListPage />);

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(
      screen.getByText('No se pudo conectar con el servidor.')
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Leche')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('muestra un mensaje propio cuando el servidor responde 500', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        respuesta({ error: 'Operation listaCompra.find() timed out' }, 500)
      )
    );

    render(<ShoppingListPage />);

    expect(
      await screen.findByText(
        'El servidor ha fallado. Inténtalo de nuevo en un momento.'
      )
    ).toBeTruthy();
  });

  it('muestra el rechazo 401 si la sesión no es válida', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta({ error: 'No autenticado' }, 401)));
    render(<ShoppingListPage />);
    expect(await screen.findByText('No autenticado')).toBeTruthy();
    expect(screen.queryByText('Tu lista está vacía.')).toBeNull();
  });

  it('pide un token CSRF y lo envía al añadir un producto', async () => {
    const fetchMock = await renderLista();
    fetchMock.mockResolvedValueOnce(respuesta({ token: 'token-de-prueba' }));
    fetchMock.mockResolvedValueOnce(respuesta({
      _id: 'b3', nombre: 'Sal', cantidad: 1, unidad: 'ud', comprado: false
    }));

    addProduct('Sal');

    expect(await screen.findByText('Sal añadido a la lista.')).toBeTruthy();
    expect(fetchMock).toHaveBeenNthCalledWith(2, '/api/lista-compra/csrf', {
      credentials: 'include'
    });
    expect(fetchMock).toHaveBeenNthCalledWith(3, '/api/lista-compra', {
      credentials: 'include',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'token-de-prueba' },
      body: JSON.stringify({ nombre: 'Sal', cantidad: 1, unidad: 'ud' })
    });
  });

  it('conserva el formulario si no consigue el token CSRF', async () => {
    const fetchMock = await renderLista();
    fetchMock.mockResolvedValueOnce(respuesta({ error: 'No autenticado' }, 401));

    addProduct('Sal');
    expect(await screen.findByText('No autenticado')).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('muestra el mensaje del servidor cuando la respuesta no es correcta', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(respuesta({ error: 'peticion no valida' }, 400))
    );

    render(<ShoppingListPage />);

    expect(await screen.findByText('peticion no valida')).toBeTruthy();
  });

  it('abre la hoja de añadir y la cierra con Escape', async () => {
    await renderLista();

    openSheet();

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByLabelText('Producto')).toBeTruthy();
    expect(screen.getByLabelText('Cantidad')).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('añade un producto con el POST y lo pinta en su sección', async () => {
    const fetchMock = await renderLista();
    fetchMock.mockResolvedValueOnce(respuesta({ token: 'token-de-prueba' }));
    fetchMock.mockResolvedValueOnce(
      respuesta({
        _id: 'b1',
        nombre: 'Arroz',
        cantidad: 2,
        unidad: 'kg',
        comprado: false
      })
    );

    addProduct('Arroz', '2 kg');

    expect(await screen.findByText('Arroz añadido a la lista.')).toBeTruthy();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/lista-compra', {
      credentials: 'include',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'token-de-prueba' },
      body: JSON.stringify({ nombre: 'Arroz', cantidad: 2, unidad: 'kg' })
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(
      screen.getByRole('heading', { name: 'Despensa y básicos' })
    ).toBeTruthy();
    expect(screen.getByText('Arroz')).toBeTruthy();
    expect(screen.getByText('2 kg')).toBeTruthy();
    expect(screen.getByText('Añadido ahora')).toBeTruthy();
    expect(screen.getByText('Te falta 1 cosa para la semana')).toBeTruthy();
  });

  it('usa 1 ud cuando no se indica cantidad', async () => {
    const fetchMock = await renderLista();
    fetchMock.mockResolvedValueOnce(respuesta({ token: 'token-de-prueba' }));
    fetchMock.mockResolvedValueOnce(
      respuesta({
        _id: 'b2',
        nombre: 'Sal',
        cantidad: 1,
        unidad: 'ud',
        comprado: false
      })
    );

    addProduct('Sal');

    expect(await screen.findByText('Sal añadido a la lista.')).toBeTruthy();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/lista-compra', {
      credentials: 'include',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'token-de-prueba' },
      body: JSON.stringify({ nombre: 'Sal', cantidad: 1, unidad: 'ud' })
    });

    const item = screen.getByText('Sal').closest('li');
    expect(within(item).getByText('1 ud')).toBeTruthy();
  });

  it('mantiene la hoja abierta si el POST falla', async () => {
    const fetchMock = await renderLista();
    fetchMock.mockResolvedValueOnce(respuesta({ token: 'token-de-prueba' }));
    fetchMock.mockResolvedValueOnce(
      respuesta({ error: 'El nombre es obligatorio' }, 400)
    );

    addProduct('Arroz', '2 kg');

    expect(await screen.findByText('El nombre es obligatorio')).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByLabelText('Producto').value).toBe('Arroz');
    expect(screen.queryByText('Añadido ahora')).toBeNull();
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('muestra un error si el nombre está vacío', async () => {
    await renderLista();

    addProduct('   ', '2');

    expect(screen.getByRole('alert').textContent).toBe(
      'El nombre del producto es obligatorio.'
    );
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('marca un producto como comprado con el PATCH', async () => {
    const fetchMock = await renderLista([LECHE]);
    fetchMock.mockResolvedValueOnce(respuesta({ token: 'token-de-prueba' }));
    fetchMock.mockResolvedValueOnce(respuesta({ ...LECHE, comprado: true }));

    fireEvent.click(
      screen.getByRole('button', { name: 'Marcar Leche como comprado' })
    );

    expect(
      await screen.findByText('Leche marcado como comprado.')
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/lista-compra/a1', {
      credentials: 'include',
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'token-de-prueba' },
      body: JSON.stringify({ comprado: true })
    });

    const item = screen.getByText('Leche').closest('li');
    expect(item.className).toContain('shopping-item--bought');
    expect(
      screen.getByText('¡Compra completada! Todo en el carrito.')
    ).toBeTruthy();

    await waitFor(
      () =>
        expect(
          screen.queryByText('Leche marcado como comprado.')
        ).toBeNull(),
      { timeout: 6000 }
    );
  }, 8000);

  it('mantiene el producto pendiente si el PATCH falla', async () => {
    const fetchMock = await renderLista([LECHE]);
    fetchMock.mockResolvedValueOnce(respuesta({ token: 'token-de-prueba' }));
    fetchMock.mockResolvedValueOnce(
      respuesta({ error: 'El servidor ha fallado.' }, 500)
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Marcar Leche como comprado' })
    );

    expect(
      await screen.findByText(
        'El servidor ha fallado. Inténtalo de nuevo en un momento.'
      )
    ).toBeTruthy();

    const item = screen.getByText('Leche').closest('li');
    expect(item.className).not.toContain('shopping-item--bought');
    expect(screen.getByText('Te falta 1 cosa para la semana')).toBeTruthy();
  });

  it('pide confirmación antes de eliminar y cancela sin llamar a la API', async () => {
    const fetchMock = await renderLista([LECHE]);

    const dialog = openDeleteDialog('Leche');

    expect(within(dialog).getByText(/Leche/)).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Leche')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('elimina un producto con el DELETE y vuelve al estado vacío', async () => {
    const fetchMock = await renderLista([LECHE]);
    fetchMock.mockResolvedValueOnce(respuesta({ token: 'token-de-prueba' }));
    fetchMock.mockResolvedValueOnce(
      respuesta({ mensaje: 'Producto eliminado' })
    );

    const dialog = openDeleteDialog('Leche');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }));

    expect(
      await screen.findByText('Leche eliminado de la lista.')
    ).toBeTruthy();
    expect(screen.queryByText('Leche')).toBeNull();
    expect(screen.queryByRole('listitem')).toBeNull();
    expect(screen.getByText('Tu lista está vacía.')).toBeTruthy();
    expect(fetchMock).toHaveBeenLastCalledWith('/api/lista-compra/a1', {
      credentials: 'include',
      method: 'DELETE',
      headers: { 'X-CSRF-Token': 'token-de-prueba' }
    });
  });

  it('mantiene el producto si el DELETE falla', async () => {
    const fetchMock = await renderLista([LECHE]);
    fetchMock.mockResolvedValueOnce(respuesta({ token: 'token-de-prueba' }));
    fetchMock.mockResolvedValueOnce(
      respuesta({ error: 'Producto no encontrado' }, 404)
    );

    const dialog = openDeleteDialog('Leche');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByText('Producto no encontrado')).toBeTruthy();
    expect(screen.getByText('Leche')).toBeTruthy();
  });
});
