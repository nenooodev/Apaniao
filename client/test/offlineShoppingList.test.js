import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import {
  clearOfflineSession,
  readOfflineList,
  readOfflineUser,
  rememberOnlineUser,
  saveOfflineList
} from '../src/store/offlineShoppingList.js';

const ANA = { id: 'ana', nombre: 'Ana', email: 'ana@example.test', rol: 'admin' };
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

beforeEach(() => vi.stubGlobal('localStorage', memoryStorage()));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('offline shopping list storage', () => {
  it('remembers only a minimal identity without an admin role, email or credentials', () => {
    rememberOnlineUser(ANA);

    expect(readOfflineUser()).toEqual({
      id: 'ana',
      nombre: 'Ana',
      rol: 'user',
      offline: true
    });
    const identity = window.localStorage.getItem('apaniao:offline:account');
    expect(identity).not.toContain('ana@example.test');
    expect(identity).not.toContain('admin');
  });

  it('keeps a list readable only for the active account and clears it on a switch', () => {
    rememberOnlineUser(ANA);
    saveOfflineList(ANA.id, PRODUCTS);

    expect(readOfflineList(ANA.id)?.products).toEqual(PRODUCTS);
    expect(readOfflineList(MANU.id)).toBeNull();

    rememberOnlineUser(MANU);
    expect(readOfflineList(ANA.id)).toBeNull();
    expect(readOfflineUser()?.id).toBe(MANU.id);
  });

  it('clears the account and list on sign-out, including an offline sign-out', () => {
    rememberOnlineUser(ANA);
    saveOfflineList(ANA.id, PRODUCTS);
    clearOfflineSession();

    expect(readOfflineUser()).toBeNull();
    expect(readOfflineList(ANA.id)).toBeNull();
  });

  it('ignores malformed or missing offline identity instead of showing another list', () => {
    expect(readOfflineUser()).toBeNull();
    expect(readOfflineList(ANA.id)).toBeNull();
    window.localStorage.setItem('apaniao:offline:account', '{broken');
    expect(readOfflineUser()).toBeNull();
    expect(readOfflineList(ANA.id)).toBeNull();
  });
});
