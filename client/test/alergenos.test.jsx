import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor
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

const CATALOGO = [
  { codigo: 'gluten', etiqueta: 'Gluten' },
  { codigo: 'crustaceos', etiqueta: 'Crustáceos' },
  { codigo: 'huevo', etiqueta: 'Huevo' },
  { codigo: 'pescado', etiqueta: 'Pescado' },
  { codigo: 'cacahuete', etiqueta: 'Cacahuete' },
  { codigo: 'soja', etiqueta: 'Soja' },
  { codigo: 'leche', etiqueta: 'Leche' },
  { codigo: 'frutos-secos', etiqueta: 'Frutos secos' },
  { codigo: 'apio', etiqueta: 'Apio' },
  { codigo: 'mostaza', etiqueta: 'Mostaza' },
  { codigo: 'sesamo', etiqueta: 'Sésamo' },
  { codigo: 'sulfitos', etiqueta: 'Sulfitos' },
  { codigo: 'altramuces', etiqueta: 'Altramuces' },
  { codigo: 'moluscos', etiqueta: 'Moluscos' }
];

function respuesta(cuerpo, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => cuerpo
  };
}

function apiFake(alergiasIniciales, { errorAlAnadir } = {}) {
  const estado = {
    perfil: { ...USUARIO, alergias: [...alergiasIniciales] }
  };
  const publicar = (user) => useAuthStore.getState().actualizarPerfil(user);

  const fetchMock = vi.fn(async (url, opciones = {}) => {
    const metodo = opciones.method ?? 'GET';

    if (url === '/api/users/me' && metodo === 'GET') {
      return respuesta({ user: estado.perfil });
    }

    if (url === '/api/alergenos' && metodo === 'GET') {
      publicar(estado.perfil);
      return respuesta({ alergenos: CATALOGO });
    }

    if (url === '/api/users/me/alergias' && metodo === 'POST') {
      if (errorAlAnadir) {
        return respuesta({ error: errorAlAnadir }, 400);
      }
      const { alergeno } = JSON.parse(opciones.body);
      if (!estado.perfil.alergias.includes(alergeno)) {
        estado.perfil.alergias.push(alergeno);
      }
      return respuesta({ user: estado.perfil });
    }

    if (url.startsWith('/api/users/me/alergias/') && metodo === 'DELETE') {
      const codigo = decodeURIComponent(url.split('/').pop());
      estado.perfil.alergias = estado.perfil.alergias.filter(
        (alergeno) => alergeno !== codigo
      );
      return respuesta({ user: estado.perfil });
    }

    return respuesta({ error: 'No encontrado' }, 404);
  });

  return { fetchMock, estado };
}

function renderEn(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

beforeEach(() => {
  useAuthStore.setState({
    user: USUARIO,
    cargando: false,
    iniciando: false,
    error: null
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Edición de alérgenos en el perfil (#82)', () => {
  it('muestra las etiquetas del catálogo en lugar de los códigos', async () => {
    const { fetchMock } = apiFake(['gluten']);
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/perfil');

    expect(await screen.findByText('Gluten')).toBeTruthy();
    expect(screen.queryByText('gluten')).toBeNull();
    expect(screen.getByRole('option', { name: 'Leche' })).toBeTruthy();
  });

  it('añade un alérgeno, actualiza la sesión y lo mantiene tras recargar', async () => {
    const { fetchMock, estado } = apiFake(['gluten']);
    vi.stubGlobal('fetch', fetchMock);

    const vista = renderEn('/perfil');
    fireEvent.change(await screen.findByLabelText('Añadir alérgeno'), {
      target: { value: 'leche' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));

    expect(await screen.findByText('Leche')).toBeTruthy();
    expect(useAuthStore.getState().user.alergias).toEqual(['gluten', 'leche']);

    const alta = fetchMock.mock.calls.find(
      ([, opciones]) => opciones?.method === 'POST'
    );
    expect(alta[0]).toBe('/api/users/me/alergias');
    expect(alta[1]).toEqual(
      expect.objectContaining({ method: 'POST', credentials: 'include' })
    );
    expect(JSON.parse(alta[1].body)).toEqual({ alergeno: 'leche' });

    vista.unmount();
    renderEn('/perfil');

    expect(await screen.findByText('Leche')).toBeTruthy();
    expect(estado.perfil.alergias).toEqual(['gluten', 'leche']);
  });

  it('no ofrece un alérgeno ya añadido para evitar duplicados', async () => {
    const { fetchMock } = apiFake(['gluten']);
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/perfil');

    await screen.findByText('Gluten');
    expect(screen.queryByRole('option', { name: 'Gluten' })).toBeNull();
  });

  it('muestra el error 400 y no añade el chip', async () => {
    const { fetchMock } = apiFake([], {
      errorAlAnadir: 'El alérgeno no está en el catálogo'
    });
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/perfil');

    fireEvent.change(await screen.findByLabelText('Añadir alérgeno'), {
      target: { value: 'soja' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'El alérgeno no está en el catálogo'
    );
    expect(screen.queryByRole('listitem')).toBeNull();
    expect(useAuthStore.getState().user.alergias).toEqual([]);
  });

  it('quita un alérgeno y resincroniza la sesión', async () => {
    const { fetchMock, estado } = apiFake(['gluten', 'soja']);
    vi.stubGlobal('fetch', fetchMock);

    renderEn('/perfil');

    await screen.findByText('Soja');
    fireEvent.click(screen.getByRole('button', { name: 'Quitar Soja' }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/users/me/alergias/soja',
        expect.objectContaining({ method: 'DELETE', credentials: 'include' })
      );
      expect(estado.perfil.alergias).toEqual(['gluten']);
      expect(useAuthStore.getState().user.alergias).toEqual(['gluten']);
    });
    expect(useAuthStore.getState().user.alergias).toEqual(['gluten']);

    const borrado = fetchMock.mock.calls.find(
      ([, opciones]) => opciones?.method === 'DELETE'
    );
    expect(borrado[0]).toBe('/api/users/me/alergias/soja');
    expect(borrado[1]).toEqual(
      expect.objectContaining({ method: 'DELETE', credentials: 'include' })
    );
    expect(estado.perfil.alergias).toEqual(['gluten']);
  });
});
