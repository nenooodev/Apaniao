import polloImg from '../../assets/pollo-limon.svg';
import bowlImg from '../../assets/tupper-bowl.jpg';

// Contenido de ejemplo para revisar el inicio sin API.
// Antonio lo sustituirá por los datos reales de la despensa y los tuppers.
export const TODAY_MEAL = {
  id: 'today-1',
  name: 'Pollo al limón con arroz',
  image: polloImg,
  imageAlt: 'Ilustración de un bol de pollo al limón con arroz',
  statusLabel: 'Listo para consumir',
  slot: 'Comida',
  time: '14:00',
  servings: 2,
  note: 'Tu yo del pasado te ha dejado la comida preparada.'
};

export const DEFROST_ALERT = {
  id: 'alert-1',
  name: 'Pollo al limón',
  image: bowlImg,
  imageAlt: 'Ilustración de un bol de comida',
  title: '¡Saca el pollo del congelador!',
  text: 'Acuérdate de sacar esto del congelador esta noche para mañana.',
  when: 'Cena · Mañana'
};

export const UPCOMING_TUPPERS = [
  {
    id: 'tupper-1',
    name: 'Lentejas estofadas',
    when: 'Mañana',
    servings: 2,
    status: 'fridge'
  },
  {
    id: 'tupper-2',
    name: 'Lasaña de calabacín',
    when: 'Jueves',
    servings: 3,
    status: 'frozen'
  }
];

export const TUPPER_STATUSES = [
  { id: 'ready', label: 'Listo para consumir', icon: 'check_circle' },
  { id: 'fridge', label: 'Refrigerado', icon: 'kitchen' },
  { id: 'frozen', label: 'Congelado', icon: 'ac_unit' }
];

export function findStatus(id) {
  return TUPPER_STATUSES.find((status) => status.id === id) ?? TUPPER_STATUSES[0];
}
