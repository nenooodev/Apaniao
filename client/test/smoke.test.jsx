import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import App from '../src/App.jsx';
import { useAuthStore } from '../src/store/authStore.js';

afterEach(cleanup);

describe('Portada', () => {
  it('muestra el inicio de Apañao y nunca queda en blanco', () => {
    useAuthStore.setState({
      user: {
        id: 'u-lucia',
        nombre: 'Lucía',
        email: 'lucia@example.com',
        rol: 'user'
      },
      cargando: false,
      iniciando: false,
      error: null
    });

    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Hola, Lucía' })
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Para hoy' })).toBeTruthy();
  });
});
