import { create } from 'zustand';
import {
  registrar as registrarApi,
  login as loginApi,
  logout as logoutApi,
  obtenerMe,
  refresh as refreshApi
} from '../api/auth.js';
import {
  clearOfflineSession,
  clearPendingLogout,
  hasPendingLogout,
  markPendingLogout,
  readOfflineUser,
  rememberOnlineUser
} from './offlineShoppingList.js';

/**
 * Estado global de la sesión en el cliente.
 * Guarda el usuario devuelto por la API, lo restaura al recargar la página
 * (pedido de #96: primero /me y, si no hay acceso válido, refresh + /me) y
 * expone las acciones de registro, inicio y cierre de sesión.
 */
export const useAuthStore = create((set) => ({
  user: null,
  cargando: false,
  iniciando: true,
  error: null,

  limpiarError: () => set({ error: null }),

  // El perfil ya guardado en el servidor pasa a ser la fuente de la sesión.
  actualizarPerfil: (user) => set({ user, error: null }),

  registrar: async (datos) => {
    set({ cargando: true, error: null });
    try {
      const { user } = await registrarApi(datos);
      clearPendingLogout();
      rememberOnlineUser(user);
      set({ user, cargando: false });
      return user;
    } catch (err) {
      set({ cargando: false, error: err.message });
      return null;
    }
  },

  iniciarSesion: async (datos) => {
    set({ cargando: true, error: null });
    try {
      const { user } = await loginApi(datos);
      clearPendingLogout();
      rememberOnlineUser(user);
      set({ user, cargando: false });
      return user;
    } catch (err) {
      set({ cargando: false, error: err.message });
      return null;
    }
  },

  cerrarSesion: async () => {
    set({ cargando: true, error: null });
    try {
      await logoutApi();
      clearPendingLogout();
    } catch {
      // La cookie httpOnly sigue viva si el servidor no recibió el logout.
      markPendingLogout();
    }
    clearOfflineSession();
    set({ user: null, cargando: false });
  },

  restaurarSesion: async () => {
    if (hasPendingLogout()) {
      try {
        await logoutApi();
        clearPendingLogout();
      } catch {
        // Hasta poder cerrar la cookie con el servidor, no restaurar /me.
      }
      set({ user: null, iniciando: false });
      return;
    }
    const primero = await obtenerMe();
    if (primero.status === 200 && primero.user) {
      rememberOnlineUser(primero.user);
      set({ user: primero.user, iniciando: false });
      return;
    }
    if (primero.status === 0) {
      set({ user: readOfflineUser(), iniciando: false });
      return;
    }
    if (primero.status !== 401) {
      if (primero.status === 403) clearOfflineSession();
      set({ iniciando: false });
      return;
    }
    try {
      await refreshApi();
    } catch {
      clearOfflineSession();
      set({ user: null, iniciando: false });
      return;
    }
    const segundo = await obtenerMe();
    if (segundo.status === 200 && segundo.user) {
      rememberOnlineUser(segundo.user);
      set({ user: segundo.user, iniciando: false });
      return;
    }
    clearOfflineSession();
    set({ user: null, iniciando: false });
  }
}));
