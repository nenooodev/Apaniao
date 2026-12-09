import { useState } from 'react';
import { UPCOMING_TUPPERS } from './homeData.js';

let nextId = 1;

/**
 * Estado local del inicio.
 * Antonio sustituirá el interior por las llamadas a la API: hoy, avisos
 * de descongelación y próximos tuppers.
 */
export function useDashboard() {
  const [alertDone, setAlertDone] = useState(false);
  const [upcoming, setUpcoming] = useState(UPCOMING_TUPPERS);

  function completeAlert() {
    setAlertDone(true);
  }

  function addTupper({ name, status, servings }) {
    const tupper = {
      id: `local-${nextId}`,
      name,
      when: 'Hoy',
      servings,
      status
    };

    nextId += 1;
    setUpcoming((current) => [tupper, ...current]);
  }

  return { alertDone, completeAlert, upcoming, addTupper };
}
