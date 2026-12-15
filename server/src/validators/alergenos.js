/**
 * Catálogo único de alérgenos de etiquetado de la UE.
 * Se guardan los códigos en MongoDB; las etiquetas son solo para la interfaz.
 */
export const CATALOGO_ALERGENOS = Object.freeze({
  gluten: 'Gluten',
  crustaceos: 'Crustáceos',
  huevo: 'Huevo',
  pescado: 'Pescado',
  cacahuete: 'Cacahuete',
  soja: 'Soja',
  leche: 'Leche',
  'frutos-secos': 'Frutos secos',
  apio: 'Apio',
  mostaza: 'Mostaza',
  sesamo: 'Sésamo',
  sulfitos: 'Sulfitos',
  altramuces: 'Altramuces',
  moluscos: 'Moluscos'
});

export function listarAlergenos() {
  return Object.entries(CATALOGO_ALERGENOS).map(([codigo, etiqueta]) => ({
    codigo,
    etiqueta
  }));
}

export function normalizarAlergeno(valor) {
  if (typeof valor !== 'string') return null;
  const codigo = valor.trim().toLowerCase();
  return Object.hasOwn(CATALOGO_ALERGENOS, codigo) ? codigo : null;
}
