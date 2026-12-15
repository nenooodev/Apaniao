import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { runInNewContext } from 'node:vm';

const workerPath = resolve(process.cwd(), 'public/sw.js');
const origin = 'https://apaniao.test';

function response(body = '', options = {}) {
  return {
    ok: true,
    type: 'basic',
    text: async () => body,
    clone() {
      return response(body, options);
    },
    ...options
  };
}

function workerWith(fetch) {
  const handlers = {};
  const entries = new Map();
  const cache = {
    match: vi.fn(async (request) => entries.get(new URL(request.url ?? request, origin).href)),
    put: vi.fn(async (request, value) => {
      entries.set(new URL(request.url ?? request, origin).href, value);
    }),
    addAll: vi.fn(async (requests) => {
      for (const request of requests) {
        await cache.put(request, await fetch(request));
      }
    })
  };
  const caches = {
    open: vi.fn(async () => cache),
    keys: vi.fn(async () => []),
    delete: vi.fn(async () => true),
    match: cache.match
  };
  const self = {
    location: { origin },
    addEventListener: (name, handler) => {
      handlers[name] = handler;
    },
    clients: { claim: vi.fn(async () => {}) },
    skipWaiting: vi.fn(async () => {})
  };

  runInNewContext(readFileSync(workerPath, 'utf8'), { self, caches, fetch, URL });

  function dispatch(type, request) {
    let task;
    handlers[type]({
      request,
      waitUntil: (promise) => {
        task = promise;
      },
      respondWith: (promise) => {
        task = promise;
      }
    });
    return task;
  }

  return { dispatch, cache, caches, entries, fetch };
}

describe('public app shell service worker', () => {
  it('pre-caches only public shell files and bundled assets for an offline restart', async () => {
    const fetch = vi.fn(async (request) => response(
      request === '/index.html'
        ? '<script src="/assets/index-abc.js"></script><link href="/assets/index-def.css">'
        : ''
    ));
    const worker = workerWith(fetch);

    await worker.dispatch('install');

    expect(worker.entries.has(`${origin}/index.html`)).toBe(true);
    expect(worker.entries.has(`${origin}/assets/index-abc.js`)).toBe(true);
    expect(worker.entries.has(`${origin}/assets/index-def.css`)).toBe(true);
    expect([...worker.entries.keys()].some((url) => url.includes('/api'))).toBe(false);
  });

  it('falls back to the public HTML shell when an offline SPA navigation fails', async () => {
    const shell = response('<div id="root"></div>');
    const fetch = vi.fn(async (request) => {
      if (request === '/index.html') return shell;
      if (request?.mode === 'navigate') throw new TypeError('offline');
      return response();
    });
    const worker = workerWith(fetch);
    await worker.dispatch('install');

    const result = await worker.dispatch('fetch', {
      url: `${origin}/lista-compra`,
      method: 'GET',
      mode: 'navigate'
    });

    expect(await result.text()).toContain('id="root"');
    expect(worker.entries.has(`${origin}/lista-compra`)).toBe(false);
  });

  it('never intercepts or caches private API requests, including when offline', async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError('offline'));
    const worker = workerWith(fetch);
    const request = { url: `${origin}/api/lista-compra`, method: 'GET', mode: 'cors' };

    expect(worker.dispatch('fetch', request)).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
    expect(worker.caches.open).not.toHaveBeenCalled();
    expect(worker.cache.put).not.toHaveBeenCalled();
  });
});
