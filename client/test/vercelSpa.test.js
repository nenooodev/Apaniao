import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';

const configPath = resolve(process.cwd(), 'vercel.json');

describe('Vercel SPA fallback', () => {
  it('rewrites client-side routes such as /registro to index.html', () => {
    expect(existsSync(configPath), `Missing Vercel config: ${configPath}`).toBe(true);

    const config = JSON.parse(readFileSync(configPath, 'utf8'));

    expect(config.rewrites).toContainEqual({
      source: '/(.*)',
      destination: '/index.html',
    });
  });
});
