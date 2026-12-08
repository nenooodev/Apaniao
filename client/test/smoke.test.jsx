import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import App from '../src/App.jsx';

afterEach(cleanup);

describe('Portada', () => {
  it('muestra el inicio de Apañao y nunca queda en blanco', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Hola, Lucía' })
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Para hoy' })).toBeTruthy();
  });
});
