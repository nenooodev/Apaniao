// El formulario escribe la cantidad como texto libre ("200 g", "2 uds"),
// pero el servidor guarda un numero mayor que 0 y una unidad aparte.
// Estas funciones traducen entre los dos formatos.

const UNIDAD_POR_DEFECTO = 'ud';

const PALABRAS_FRESCAS = [
  'leche',
  'huevo',
  'queso',
  'yogur',
  'mantequilla',
  'carne',
  'pollo',
  'pescado',
  'fruta',
  'verdura',
  'tomate',
  'lechuga',
  'manzana',
  'platano',
  'aguacate',
  'pan',
  'jamon',
  'embutido',
  'zumo',
  'pimiento',
  'cebolla',
  'zanahoria'
];

function normalizarUnidad(unidad) {
  const limpia = unidad.toLowerCase();

  if (
    !limpia ||
    limpia === 'ud' ||
    limpia === 'uds' ||
    limpia === 'unidad' ||
    limpia === 'unidades'
  ) {
    return UNIDAD_POR_DEFECTO;
  }

  return unidad;
}

/**
 * '200 g' -> { cantidad: 200, unidad: 'g' }
 * '2 uds' -> { cantidad: 2, unidad: 'ud' }
 * ''      -> { cantidad: 1, unidad: 'ud' } (valores por defecto del modelo)
 */
export function parseCantidad(texto) {
  const limpio = String(texto ?? '')
    .trim()
    .replace(',', '.');
  const numero = limpio.match(/\d+(?:\.\d+)?/);

  if (!numero) {
    return { cantidad: 1, unidad: UNIDAD_POR_DEFECTO };
  }

  const cantidad = Number(numero[0]);

  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    return { cantidad: 1, unidad: UNIDAD_POR_DEFECTO };
  }

  const unidad = limpio.replace(numero[0], ' ').replace(/\s+/g, ' ').trim();

  return { cantidad, unidad: normalizarUnidad(unidad) };
}

export function formatearCantidad(cantidad, unidad) {
  const numero = Number(cantidad);
  const valor = Number.isFinite(numero) ? String(numero).replace('.', ',') : '1';
  const sufijo = unidad || UNIDAD_POR_DEFECTO;

  return `${valor} ${sufijo}`;
}

export function categoriaPorNombre(nombre) {
  const normalizado = String(nombre ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  return PALABRAS_FRESCAS.some((palabra) => normalizado.includes(palabra))
    ? 'frescos'
    : 'despensa';
}

/**
 * Documento del servidor -> producto que pinta la pantalla.
 * { _id, nombre, cantidad, unidad, comprado } -> { id, name, quantity, ... }
 */
export function mapearProducto(documento) {
  return {
    id: documento._id,
    name: documento.nombre,
    quantity: formatearCantidad(documento.cantidad, documento.unidad),
    note: '',
    category: categoriaPorNombre(documento.nombre),
    bought: Boolean(documento.comprado)
  };
}
