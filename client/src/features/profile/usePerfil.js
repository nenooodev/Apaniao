import { useEffect, useState } from 'react';
import {
  actualizarPerfil as actualizarPerfilApi,
  obtenerPerfil
} from '../../api/perfil.js';
import { useAuthStore } from '../../store/authStore.js';

/**
 * Perfil del usuario autenticado. Carga desde /api/users/me y, tras guardar,
 * actualiza el store de sesión para que la cabecera refleje el nombre nuevo.
 */
export function usePerfil() {
  const actualizarUsuario = useAuthStore((state) => state.actualizarPerfil);
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;

    obtenerPerfil()
      .then((user) => {
        if (activo) {
          setPerfil(user);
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

  async function guardar(cambios) {
    setGuardando(true);
    setError('');
    try {
      const user = await actualizarPerfilApi(cambios);
      setPerfil(user);
      actualizarUsuario(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return { perfil, cargando, guardando, error, guardar };
}
