import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppRoutes from '../src/routes/AppRoutes.jsx';
import SessionBadge from '../src/components/SessionBadge.jsx';
import { useAuthStore } from '../src/store/authStore.js';

const USUARIO = {
  id: 'u1',
  nombre: 'Afri',
  email: 'afri@example.com',
  rol: 'user'
};

const ADMIN = {
  id: 'admin1',
  nombre: 'Manu',
  email: 'manu@example.com',
  rol: 'admin'
};

const USUARIOS = [
  { id: 'admin1', nombre: 'Manu', email: 'manu@example.com', rol: 'admin', activo: true },
  { id: 'u2', nombre: 'Ana', email: 'ana@example.com', rol: 'user', activo: true }
];

function fijarSesion(user, iniciando = false) {
  useAuthStore.setState({
    user,
    cargando: false,
    iniciando,
    error: null
  });
}

function respuesta(cuerpo, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => cuerpo
  };
}

function apiFake(usuarios, { errorEn } = {}) {
  const estado = { usuarios: [...usuarios] };
  return vi.fn(async (url, opciones = {}) => {
    const metodo = opciones.method ?? 'GET';
    if (errorEn === metodo) {
      return respuesta({ error: 'Solo administradores' }, 403);
    }
    if (url === '/api/admin/users' && metodo === 'GET') {
      return respuesta({ users: estado.usuarios });
    }
    if (metodo === 'PATCH') {
      const id = url.split('/').at(-2);
      const cambios = JSON.parse(opciones.body);
      estado.usuarios = estado.usuarios.map((u) =>
        u.id === id ? { ...u, ...cambios } : u
      );
      return respuesta({ user: estado.usuarios.find((u) => u.id === id) });
    }
    return respuesta({ error: 'No encontrado' }, 404);
  });
}

function renderRuta(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

async function filaDe(email) {
  const celda = await screen.findByText(email);
  return celda.closest('li');
}

beforeEach(() => {
  fijarSesion(null);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Panel de administración (#179)', () => {
  it('un usuario normal no accede al panel y vuelve a la portada', () => {
    fijarSesion(USUARIO);

    renderRuta('/admin');

    expect(screen.getByRole('heading', { name: 'Hola, Afri' })).toBeTruthy();
    expect(
      screen.queryByRole('heading', { name: 'Administración' })
    ).toBeNull();
  });

  it('sin sesión redirige al login', () => {
    renderRuta('/admin');

    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeTruthy();
  });

  it('un administrador ve la lista con el rol y el estado de cada usuario', async () => {
    fijarSesion(ADMIN);
    vi.stubGlobal('fetch', apiFake(USUARIOS));

    renderRuta('/admin');

    expect(
      await screen.findByRole('heading', { name: 'Administración' })
    ).toBeTruthy();
    const filaAna = await filaDe('ana@example.com');
    expect(within(filaAna).getByText('Ana')).toBeTruthy();
    expect(within(filaAna).getByRole('combobox').value).toBe('user');
    expect(
      within(filaAna).getByRole('button', { name: 'Desactivar' })
    ).toBeTruthy();
    const filaManu = await filaDe('manu@example.com');
    expect(within(filaManu).getByRole('combobox').value).toBe('admin');
    expect(
      within(filaManu).getByRole('button', { name: 'Desactivar' })
    ).toBeTruthy();
  });

  it('deshabilita el rol y el estado en la fila del propio administrador', async () => {
    fijarSesion(ADMIN);
    vi.stubGlobal('fetch', apiFake(USUARIOS));

    renderRuta('/admin');

    const filaPropia = await filaDe('manu@example.com');
    expect(within(filaPropia).getByRole('combobox').disabled).toBe(true);
    expect(
      within(filaPropia).getByRole('button', { name: 'Desactivar' }).disabled
    ).toBe(true);

    const filaAjena = await filaDe('ana@example.com');
    expect(within(filaAjena).getByRole('combobox').disabled).toBe(false);
    expect(
      within(filaAjena).getByRole('button', { name: 'Desactivar' }).disabled
    ).toBe(false);
  });

  it('cambiar el rol de un usuario llama a la API y muestra el cambio', async () => {
    fijarSesion(ADMIN);
    const fetchMock = apiFake(USUARIOS);
    vi.stubGlobal('fetch', fetchMock);

    renderRuta('/admin');

    const filaAna = await filaDe('ana@example.com');
    fireEvent.change(within(filaAna).getByRole('combobox'), {
      target: { value: 'admin' }
    });

    expect(
      await screen.findByText('Rol actualizado')
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/admin/users/u2/rol',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ rol: 'admin' })
      })
    );
    expect(within(filaAna).getByRole('combobox').value).toBe('admin');
  });

  it('desactivar un usuario llama a la API y muestra el cambio', async () => {
    fijarSesion(ADMIN);
    const fetchMock = apiFake(USUARIOS);
    vi.stubGlobal('fetch', fetchMock);

    renderRuta('/admin');

    const filaAna = await filaDe('ana@example.com');
    fireEvent.click(
      within(filaAna).getByRole('button', { name: 'Desactivar' })
    );

    expect(await screen.findByText('Estado actualizado')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/admin/users/u2/estado',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ activo: false })
      })
    );
    expect(
      within(filaAna).getByRole('button', { name: 'Activar' })
    ).toBeTruthy();
  });

  it('muestra un aviso de error si la API rechaza la acción', async () => {
    fijarSesion(ADMIN);
    vi.stubGlobal('fetch', apiFake(USUARIOS, { errorEn: 'GET' }));

    renderRuta('/admin');

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe('Solo administradores');
  });

  it('el enlace de administración solo aparece en la sesión del admin', () => {
    fijarSesion(USUARIO);
    const { unmount } = render(<SessionBadge />);
    expect(screen.queryByRole('link', { name: 'Administración' })).toBeNull();
    unmount();

    fijarSesion(ADMIN);
    render(<SessionBadge />);
    expect(
      screen.getByRole('link', { name: 'Administración' }).getAttribute('href')
    ).toBe('/admin');
  });
});
