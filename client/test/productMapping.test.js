import { describe, it, expect } from 'vitest';
import {
  parseCantidad,
  formatearCantidad,
  categoriaPorNombre,
  mapearProducto
} from '../src/features/shopping/productMapping.js';

describe('parseCantidad', () => {
  it.each([
    ['200 g', { cantidad: 200, unidad: 'g' }],
    ['2 uds', { cantidad: 2, unidad: 'ud' }],
    ['1,5 kg', { cantidad: 1.5, unidad: 'kg' }],
    ['3', { cantidad: 3, unidad: 'ud' }],
    ['', { cantidad: 1, unidad: 'ud' }],
    ['al gusto', { cantidad: 1, unidad: 'ud' }],
    ['0 ud', { cantidad: 1, unidad: 'ud' }]
  ])('convierte %s', (texto, esperado) => {
    expect(parseCantidad(texto)).toEqual(esperado);
  });
});

describe('formatearCantidad', () => {
  it('junta numero y unidad', () => {
    expect(formatearCantidad(200, 'g')).toBe('200 g');
    expect(formatearCantidad(1.5, 'kg')).toBe('1,5 kg');
  });

  it('usa ud cuando falta la unidad', () => {
    expect(formatearCantidad(2)).toBe('2 ud');
  });
});

describe('categoriaPorNombre', () => {
  it('manda los alimentos frescos a frescos', () => {
    expect(categoriaPorNombre('Leche')).toBe('frescos');
    expect(categoriaPorNombre('Plátano')).toBe('frescos');
  });

  it('manda el resto a despensa', () => {
    expect(categoriaPorNombre('Papel de cocina')).toBe('despensa');
  });
});

describe('mapearProducto', () => {
  it('traduce el documento del servidor al producto de la pantalla', () => {
    expect(
      mapearProducto({
        _id: 'a1',
        nombre: 'Leche',
        cantidad: 2,
        unidad: 'l',
        comprado: false
      })
    ).toEqual({
      id: 'a1',
      name: 'Leche',
      quantity: '2 l',
      note: '',
      category: 'frescos',
      bought: false
    });
  });
});
