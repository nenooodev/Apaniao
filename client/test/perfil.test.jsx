import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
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

const PERFIL = {
  ...USUARIO,
  alergias: ['gluten']
};

function fijarSesion(user) {
  useAuthStore.setState({
    user,
    cargando: false,
    iniciando: false,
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

function apiFake(perfilInicial, { errorAlGuardar } = {}) {
  const estado = { perfil: { ...perfilInicial } };

  const fetchMock = vi.fn(async (url, opciones = {}) => {
    const metodo = opciones.method ?? 'GET';

    if (url === '/api/users/me' && metodo === 'GET') {
      return respuesta({ user: estado.perfil });
    }

    if (url === '/api/alergenos' && metodo === 'GET') {
      return respuesta({
        alergenos: [
          { codigo: 'gluten', etiqueta: 'Gluten' },
          { codigo: 'leche', etiqueta: 'Leche' }
        ]
      });
    }

    if (url === '/api/users/me' && metodo === 'PUT') {
      if (errorAlGuardar) {
        return respuesta(
          { error: errorAlGuardar.error },
          errorAlGuardar.status
        );
      }
      const cambios = JSON.parse(opciones.body);
      const resto = { ...cambios };
      delete resto.password;
      estado.perfil = { ...estado.perfil, ...resto };
      return respuesta({ user: estado.perfil });
    }

    return respuesta({ error: 'No encontrado' }, 404);
  });

  return { fetchMock, estado };
}

function renderEn(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <SessionBadge />
      <AppRoutes />
    </MemoryRouter>
  );
}

beforeEach(() => {
  fijarSesion(null);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Página de perfil (#81)', () => {
  it('muestra los datos reales del usuario autenticado', async () => {
    fijarSesion(USUARIO);
    const { fetchMock } = apiFake(PERFIL);
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/perfil');

    expect(
      await screen.findByRole('heading', { name: 'Mi perfil' })
    ).toBeTruthy();
    expect(screen.getByLabelText('Nombre').value).toBe('Afri');
    expect(screen.getByLabelText('Email').value).toBe('afri@example.com');
    expect(screen.getByText('Gluten')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith('/api/users/me', {
      credentials: 'include'
    });
  });

  it('guarda el perfil y actualiza el nombre de la cabecera al instante', async () => {
    fijarSesion(USUARIO);
    const { fetchMock } = apiFake(PERFIL);
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/perfil');

    fireEvent.change(await screen.findByLabelText('Nombre'), {
      target: { value: 'Aarón Nuevo' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('Aarón Nuevo')).toBeTruthy();
    expect(useAuthStore.getState().user.nombre).toBe('Aarón Nuevo');

    const guardado = fetchMock.mock.calls.find(
      ([, opciones]) => opciones?.method === 'PUT'
    );
    expect(guardado[0]).toBe('/api/users/me');
    expect(guardado[1]).toEqual(
      expect.objectContaining({ method: 'PUT', credentials: 'include' })
    );
    expect(JSON.parse(guardado[1].body)).toMatchObject({
      nombre: 'Aarón Nuevo'
    });
  });

  it('muestra el error del servidor y no cambia la sesión', async () => {
    fijarSesion(USUARIO);
    const { fetchMock } = apiFake(PERFIL, {
      errorAlGuardar: {
        error: 'El email ya está registrado',
        status: 409
      }
    });
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/perfil');

    fireEvent.change(await screen.findByLabelText('Email'), {
      target: { value: 'otra@example.com' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'El email ya está registrado'
    );
    expect(useAuthStore.getState().user.email).toBe('afri@example.com');
  });

  it('redirige al login si no hay sesión', () => {
    fijarSesion(null);
    vi.stubGlobal('fetch', vi.fn());

    renderEn('/perfil');

    expect(
      screen.getByRole('heading', { name: 'Inicia sesión' })
    ).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Mi perfil' })).toBeNull();
  });

  it('añade el enlace al perfil sin quitar el enlace de administración', async () => {
    fijarSesion(ADMIN);
    const { fetchMock } = apiFake({ ...PERFIL, rol: 'admin' });
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/perfil');

    expect(
      await screen.findByRole('heading', { name: 'Mi perfil' })
    ).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /mi perfil/i })
    ).toBeTruthy();
    expect(
      screen.getByRole('link', { name: /administración/i })
    ).toBeTruthy();
  });
});
