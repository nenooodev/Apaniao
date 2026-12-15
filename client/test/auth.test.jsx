import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Login from '../src/pages/Login.jsx';
import Register from '../src/pages/Register.jsx';
import { useAuthStore } from '../src/store/authStore.js';

const USUARIO = {
  id: 'u1',
  nombre: 'Afri',
  email: 'afri@example.com',
  rol: 'user'
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  useAuthStore.setState({
    user: null,
    cargando: false,
    iniciando: true,
    error: null
  });
});

function respuesta(cuerpo, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => cuerpo
  };
}

function renderEn(ruta, componente) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path={ruta} element={componente} />
        <Route path="/" element={<p>Inicio de prueba</p>} />
      </Routes>
    </MemoryRouter>
  );
}

function rellenar(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), {
    target: { value: valor }
  });
}

describe('Autenticación', () => {
  it('registra una cuenta y entra al inicio', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(respuesta({ user: USUARIO }, 201));
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/registro', <Register />);
    rellenar('Nombre', 'Afri');
    rellenar('Email', 'afri@example.com');
    rellenar('Contraseña', 'secreto123');
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText('Inicio de prueba')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/register',
      expect.objectContaining({ method: 'POST', credentials: 'include' })
    );
    expect(useAuthStore.getState().user).toEqual(USUARIO);
  });

  it('muestra el error del servidor si la contraseña es incorrecta', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(respuesta({ error: 'Credenciales inválidas' }, 401))
    );

    renderEn('/login', <Login />);
    rellenar('Email', 'afri@example.com');
    rellenar('Contraseña', 'incorrecta');
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Credenciales inválidas'
    );
    expect(screen.queryByText('Inicio de prueba')).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('avisa si el email ya está registrado al crear la cuenta', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        respuesta({ error: 'El email ya está registrado' }, 409)
      )
    );

    renderEn('/registro', <Register />);
    rellenar('Nombre', 'Afri');
    rellenar('Email', 'afri@example.com');
    rellenar('Contraseña', 'secreto123');
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'El email ya está registrado'
    );
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('cierra la sesión y limpia el usuario', async () => {
    useAuthStore.setState({ user: USUARIO });
    const fetchMock = vi.fn().mockResolvedValue(respuesta({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);

    await useAuthStore.getState().cerrarSesion();

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/logout',
      expect.objectContaining({ method: 'POST', credentials: 'include' })
    );
    expect(useAuthStore.getState().user).toBeNull();
  });
});

describe('Restauración de sesión al recargar (#96)', () => {
  function urlsDelMock(fetchMock) {
    return fetchMock.mock.calls.map(([url]) => url);
  }

  it('guarda el usuario si /me responde con cookies válidas', async () => {
    const fetchMock = vi.fn().mockResolvedValue(respuesta({ user: USUARIO }));
    vi.stubGlobal('fetch', fetchMock);

    await useAuthStore.getState().restaurarSesion();

    expect(useAuthStore.getState().user).toEqual(USUARIO);
    expect(useAuthStore.getState().iniciando).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/api/auth/me', {
      credentials: 'include'
    });
  });

  it('renueva con refresh y reintenta /me si el access expiró', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(respuesta({ error: 'Token expirado' }, 401))
      .mockResolvedValueOnce(respuesta({ ok: true }))
      .mockResolvedValueOnce(respuesta({ user: USUARIO }));
    vi.stubGlobal('fetch', fetchMock);

    await useAuthStore.getState().restaurarSesion();

    expect(urlsDelMock(fetchMock)).toEqual([
      '/api/auth/me',
      '/api/auth/refresh',
      '/api/auth/me'
    ]);
    expect(useAuthStore.getState().user).toEqual(USUARIO);
    expect(useAuthStore.getState().iniciando).toBe(false);
  });

  it('deja user en null sin mostrar error si refresh también falla', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(respuesta({ error: 'Token expirado' }, 401))
      .mockResolvedValueOnce(
        respuesta({ error: 'Refresh token inválido o expirado' }, 401)
      );
    vi.stubGlobal('fetch', fetchMock);

    await useAuthStore.getState().restaurarSesion();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().error).toBeNull();
    expect(useAuthStore.getState().iniciando).toBe(false);
  });

  it('inicia sesión con el login y guarda el usuario', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(respuesta({ user: USUARIO }))
    );

    renderEn('/login', <Login />);
    rellenar('Email', 'afri@example.com');
    rellenar('Contraseña', 'secreto123');
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Inicio de prueba')).toBeTruthy();
    expect(useAuthStore.getState().user).toEqual(USUARIO);
  });
});
