import { useEffect, useState } from 'react';
import {
  actualizarPerfil as actualizarPerfilApi,
  obtenerPerfil
} from '../../api/perfil.js';
import {
  anadirAlergeno as anadirAlergenoApi,
  obtenerCatalogo,
  quitarAlergeno as quitarAlergenoApi
} from '../../api/alergenos.js';
import { useAuthStore } from '../../store/authStore.js';

/**
 * Perfil del usuario autenticado, catálogo de alérgenos y edición de estos.
 * Tras cada cambio actualiza el store de sesión para que la cabecera y el
 * perfil reflejen siempre los datos guardados en el servidor.
 */
export function usePerfil() {
  const actualizarUsuario = useAuthStore((state) => state.actualizarPerfil);
  const [perfil, setPerfil] = useState(null);
  const [catalogo, setCatalogo] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [errorAlergenos, setErrorAlergenos] = useState('');

  useEffect(() => {
    let activo = true;

    Promise.all([obtenerPerfil(), obtenerCatalogo()])
      .then(([user, alergenos]) => {
        if (activo) {
          setPerfil(user);
          setCatalogo(alergenos);
          setCargando(false);
        }
      })
      .catch((err) => {
        if (activo) {
          setError(err.message);
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  function aplicarUsuario(user) {
    setPerfil(user);
    actualizarUsuario(user);
  }

  async function guardar(cambios) {
    setGuardando(true);
    setError('');
    try {
      const user = await actualizarPerfilApi(cambios);
      aplicarUsuario(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function anadir(alergeno) {
    setErrorAlergenos('');
    try {
      const { user } = await anadirAlergenoApi(alergeno);
      aplicarUsuario(user);
    } catch (err) {
      setErrorAlergenos(err.message);
    }
  }

  async function quitar(alergeno) {
    setErrorAlergenos('');
    try {
      const { user } = await quitarAlergenoApi(alergeno);
      aplicarUsuario(user);
    } catch (err) {
      setErrorAlergenos(err.message);
    }
  }

  return {
    perfil,
    catalogo,
    cargando,
    guardando,
    error,
    errorAlergenos,
    guardar,
    anadir,
    quitar
  };
}
