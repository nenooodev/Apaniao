import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import {
  render,
  screen,
  cleanup,
  act
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppRoutes from '../src/routes/AppRoutes.jsx';
import { useAuthStore } from '../src/store/authStore.js';

const USUARIO = {
  id: 'u1',
  nombre: 'Afri',
  email: 'afri@example.com',
  rol: 'user'
};

function fijarSesion(user, iniciando = false) {
  useAuthStore.setState({
    user,
    cargando: false,
    iniciando,
    error: null
  });
}

function renderRuta(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

function respuesta(cuerpo, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => cuerpo
  };
}

beforeEach(() => {
  fijarSesion(null);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Protección de rutas (#80)', () => {
  it('no redirige mientras la sesión se está recuperando', () => {
    fijarSesion(null, true);
    renderRuta('/lista-compra');

    expect(screen.getByRole('status').textContent).toBe(
      'Comprobando tu sesión…'
    );
    expect(
      screen.queryByRole('heading', { name: 'Lista de la compra' })
    ).toBeNull();
    expect(
      screen.queryByRole('heading', { name: 'Inicia sesión' })
    ).toBeNull();

    act(() => fijarSesion(null));

    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeTruthy();
  });

  it('redirige al login si no hay sesión al entrar en el inicio', () => {
    renderRuta('/');

    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Hola, Afri' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Hola, Lucía' })).toBeNull();
  });

  it('muestra la lista si hay sesión', async () => {
    fijarSesion(USUARIO);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(respuesta({ productos: [] }))
    );

    renderRuta('/lista-compra');

    expect(
      await screen.findByRole('heading', { name: 'Lista de la compra' })
    ).toBeTruthy();
  });

  it('muestra el login si no hay sesión', () => {
    renderRuta('/login');

    expect(screen.getByRole('heading', { name: 'Inicia sesión' })).toBeTruthy();
  });

  it('redirige al inicio si ya hay sesión al entrar en registro', () => {
    fijarSesion(USUARIO);

    renderRuta('/registro');

    expect(screen.getByRole('heading', { name: 'Hola, Afri' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Crea tu cuenta' })).toBeNull();
  });

  it('mantiene /estado como ruta pública durante el arranque', () => {
    fijarSesion(null, true);

    renderRuta('/estado');

    expect(
      screen.getByRole('heading', { name: 'Estado de la API' })
    ).toBeTruthy();
    expect(screen.queryByText('Comprobando tu sesión…')).toBeNull();
  });
});
