const ACCOUNT_KEY = 'apaniao:offline:account';
const LIST_PREFIX = 'apaniao:offline:list:';
const PENDING_LOGOUT_KEY = 'apaniao:offline:logout-pending';

function storage() {
  try {
    return window.localStorage;
  } catch {
    // Private mode or disabled storage must never break online login.
    return null;
  }
}

function account() {
  try {
    const saved = JSON.parse(storage()?.getItem(ACCOUNT_KEY) ?? 'null');
    return typeof saved?.id === 'string' && saved.id &&
      typeof saved?.nombre === 'string' && saved.nombre
      ? saved
      : null;
  } catch {
    return null;
  }
}

function clearListsExcept(id) {
  const local = storage();
  if (!local) return;
  for (let index = local.length - 1; index >= 0; index--) {
    const key = local.key(index);
    if (key?.startsWith(LIST_PREFIX) && key !== `${LIST_PREFIX}${id}`) {
      local.removeItem(key);
    }
  }
}

// An offline identity is a UI hint, not an authenticated session or an API
// credential. Never persist email, roles, cookies, tokens or passwords here.
export function rememberOnlineUser(user) {
  if (typeof user?.id !== 'string' || !user.id ||
      typeof user?.nombre !== 'string' || !user.nombre) return;
  try {
    clearListsExcept(user.id);
    storage()?.setItem(ACCOUNT_KEY, JSON.stringify({
      id: user.id,
      nombre: user.nombre
    }));
  } catch {
    // If storage is full, the authenticated online session still works.
  }
}

export function readOfflineUser() {
  const saved = account();
  if (!saved) return null;
  return { id: saved.id, nombre: saved.nombre, rol: 'user', offline: true };
}

export function saveOfflineList(userId, products) {
  if (!Array.isArray(products) || account()?.id !== userId) return;
  try {
    storage()?.setItem(`${LIST_PREFIX}${userId}`, JSON.stringify({
      products,
      savedAt: Date.now()
    }));
  } catch {
    // A storage error does not prevent reading the online list.
  }
}

export function readOfflineList(userId) {
  if (account()?.id !== userId) return null;
  try {
    const snapshot = JSON.parse(storage()?.getItem(`${LIST_PREFIX}${userId}`) ?? 'null');
    return Array.isArray(snapshot?.products) &&
      Number.isFinite(snapshot.savedAt) ? snapshot : null;
  } catch {
    return null;
  }
}

export function clearOfflineSession() {
  try {
    const local = storage();
    local?.removeItem(ACCOUNT_KEY);
    clearListsExcept(null);
  } catch {
    // Local logout still proceeds when browser storage is unavailable.
  }
}

// A failed logout cannot clear the httpOnly cookie without the server.
// Persist only this boolean signal, never the cookie or a token.
export function markPendingLogout() {
  try {
    storage()?.setItem(PENDING_LOGOUT_KEY, '1');
  } catch {
    // Browser storage may be disabled.
  }
}

export function hasPendingLogout() {
  try {
    return storage()?.getItem(PENDING_LOGOUT_KEY) === '1';
  } catch {
    return false;
  }
}

export function clearPendingLogout() {
  try {
    storage()?.removeItem(PENDING_LOGOUT_KEY);
  } catch {
    // Browser storage may be disabled.
  }
}
