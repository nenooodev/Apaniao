import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import Home from '../src/pages/Home.jsx';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Home: estado de la API', () => {
  it('muestra el mensaje correcto cuando /api/health responde 200', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ status: 200 }));

    render(<Home />);

    expect(await screen.findByText('La API responde y MongoDB también')).toBeTruthy();
  });

  it('muestra el mensaje correcto cuando /api/health responde 503', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ status: 503 }));

    render(<Home />);

    expect(await screen.findByText('La API responde, pero MongoDB no está disponible')).toBeTruthy();
  });

  it('muestra el mensaje de fallo cuando fetch lanza un error de red', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));

    render(<Home />);

    expect(await screen.findByText('No se ha podido consultar la API')).toBeTruthy();
  });
});
