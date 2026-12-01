import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import App from '../src/App.jsx';

afterEach(cleanup);

describe('Portada', () => {
  it('muestra el nombre de la aplicación y nunca queda en blanco', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Apañao' })).toBeTruthy();
    expect(screen.getByText('Consultando la API…')).toBeTruthy();
  });
});
