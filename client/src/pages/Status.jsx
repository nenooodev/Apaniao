import { useEffect, useState } from 'react';
import { consultarHealth } from '../api/health.js';
import './Status.css';

const MENSAJES = {
  ok: 'La API responde y MongoDB también',
  degraded: 'La API responde, pero MongoDB no está disponible',
  error: 'No se ha podido consultar la API'
};

export default function Status() {
  const [estado, setEstado] = useState('cargando');

  useEffect(() => {
    let activo = true;
    consultarHealth().then((resultado) => {
      if (activo) setEstado(resultado);
    });
    return () => {
      activo = false;
    };
  }, []);

  const ok = estado === 'ok';
  const degraded = estado === 'degraded';

  return (
    <main className="status-page">
      <p className="status-page__eyebrow">Apañao</p>
      <h1 className="status-page__title">Estado de la API</h1>
      <p
        className={`status-page__badge${
          ok ? ' status-page__badge--ok' : ''
        }${degraded ? ' status-page__badge--degraded' : ''}${
          estado === 'error' ? ' status-page__badge--error' : ''
        }`}
      >
        {estado === 'cargando' ? 'Consultando la API…' : MENSAJES[estado]}
      </p>
      <p className="status-page__help">
        Ruta técnica para comprobar la conexión con el servidor y MongoDB.
      </p>
      <a className="status-page__back" href="/">
        Volver al inicio
      </a>
    </main>
  );
}
