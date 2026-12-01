import { useEffect, useState } from 'react';
import { consultarHealth } from '../api/health.js';

const MENSAJES = {
  ok: 'La API responde y MongoDB también',
  degraded: 'La API responde, pero MongoDB no está disponible',
  error: 'No se ha podido consultar la API'
};

export default function Home() {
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

  return (
    <main>
      <h1>Apañao</h1>
      <p>{estado === 'cargando' ? 'Consultando la API…' : MENSAJES[estado]}</p>
    </main>
  );
}
