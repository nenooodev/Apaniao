import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { useAuthStore } from '../src/store/authStore.js';
import {
  hasPendingLogout,
  readOfflineList,
  readOfflineUser,
  rememberOnlineUser,
  saveOfflineList
} from '../src/store/offlineShoppingList.js';

const ANA = { id: 'ana', nombre: 'Ana', email: 'ana@example.test', rol: 'user' };
const MANU = { id: 'manu', nombre: 'Manu', email: 'manu@example.test', rol: 'user' };
const PRODUCTS = [{ _id: 'p1', nombre: 'Arroz', cantidad: 2, unidad: 'kg' }];

function memoryStorage() {
  const entries = new Map();
  return {
    get length() { return entries.size; },
    key(index) { return [...entries.keys()][index] ?? null; },
    getItem(key) { return entries.get(key) ?? null; },
    setItem(key, value) { entries.set(key, String(value)); },
    removeItem(key) { entries.delete(key); },
    clear() { entries.clear(); }
  };
}

beforeEach(() => {
  vi.stubGlobal('localStorage', memoryStorage());
  useAuthStore.setState({ user: null, iniciando: true, cargando: false, error: null });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('offline session identity', () => {
  it('restores the last account only when the session check fails due to lost connection', async () => {
    rememberOnlineUser(ANA);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    await useAuthStore.getState().restaurarSesion();

    expect(useAuthStore.getState().user).toEqual({
      id: ANA.id, nombre: ANA.nombre, rol: 'user', offline: true
    });
    expect(useAuthStore.getState().iniciando).toBe(false);
  });

  it('does not trust the saved identity after an explicit 401', async () => {
    rememberOnlineUser(ANA);
    saveOfflineList(ANA.id, PRODUCTS);
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ status: 401, ok: false, json: async () => ({}) })
      .mockRejectedValueOnce(new TypeError('offline')));

    await useAuthStore.getState().restaurarSesion();

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().iniciando).toBe(false);
    expect(readOfflineUser()).toBeNull();
    expect(readOfflineList(ANA.id)).toBeNull();
  });

  it('removes the previous account copy after logging into a different account', async () => {
    rememberOnlineUser(ANA);
    saveOfflineList(ANA.id, PRODUCTS);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => ({ user: MANU })
    }));

    await useAuthStore.getState().iniciarSesion({ email: MANU.email, password: 'ficticia' });

    expect(useAuthStore.getState().user).toEqual(MANU);
    expect(readOfflineUser()?.id).toBe(MANU.id);
    expect(readOfflineList(ANA.id)).toBeNull();
  });

  it('clears the local identity and copy even when the logout request fails offline', async () => {
    rememberOnlineUser(ANA);
    saveOfflineList(ANA.id, PRODUCTS);
    useAuthStore.setState({ user: ANA });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    await useAuthStore.getState().cerrarSesion();

    expect(useAuthStore.getState().user).toBeNull();
    expect(readOfflineUser()).toBeNull();
    expect(readOfflineList(ANA.id)).toBeNull();
    expect(hasPendingLogout()).toBe(true);
  });

  it('does not restore an old cookie while the offline logout is still pending', async () => {
    rememberOnlineUser(ANA);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await useAuthStore.getState().cerrarSesion();
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('offline'));
    vi.stubGlobal('fetch', fetchMock);
    useAuthStore.setState({ iniciando: true });

    await useAuthStore.getState().restaurarSesion();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/logout');
    expect(useAuthStore.getState().user).toBeNull();
    expect(hasPendingLogout()).toBe(true);
  });

  it('completes the pending logout online before checking /me, without reviving the old account', async () => {
    rememberOnlineUser(ANA);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await useAuthStore.getState().cerrarSesion();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => ({ ok: true })
    });
    vi.stubGlobal('fetch', fetchMock);
    useAuthStore.setState({ iniciando: true });

    await useAuthStore.getState().restaurarSesion();

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/auth/logout']);
    expect(hasPendingLogout()).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().iniciando).toBe(false);
  });

  it('clears the pending marker after a different account logs in successfully', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await useAuthStore.getState().cerrarSesion();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => ({ user: MANU })
    }));

    await useAuthStore.getState().iniciarSesion({ email: MANU.email, password: 'ficticia' });

    expect(hasPendingLogout()).toBe(false);
    expect(readOfflineUser()?.id).toBe(MANU.id);
  });
});
