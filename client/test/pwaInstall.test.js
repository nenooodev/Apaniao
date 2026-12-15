import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';

const publicDir = resolve(process.cwd(), 'public');
const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

describe('PWA installation', () => {
  it('links an Apañao manifest with standalone startup and matching theme color', () => {
    expect(html).toMatch(/<link[^>]+rel="manifest"[^>]+href="\/manifest\.webmanifest"/);

    const manifest = JSON.parse(readFileSync(resolve(publicDir, 'manifest.webmanifest'), 'utf8'));

    expect(manifest.name).toBe('Apañao');
    expect(manifest.short_name).toBe('Apañao');
    expect(manifest.start_url).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#f8f6f0');
    expect(manifest.background_color).toBe('#f8f6f0');
  });

  it('only advertises existing square PNG icons of 192 and 512 pixels, including a maskable one', () => {
    const manifest = JSON.parse(readFileSync(resolve(publicDir, 'manifest.webmanifest'), 'utf8'));

    for (const [size, purpose] of [[192, 'any'], [512, 'any'], [512, 'maskable']]) {
      const icon = manifest.icons.find(
        (entry) => entry.sizes === `${size}x${size}` && entry.purpose === purpose
      );
      expect(icon).toBeDefined();
      expect(icon.type).toBe('image/png');
      expect(icon.src.startsWith('/')).toBe(true);

      const path = resolve(publicDir, `.${icon.src}`);
      expect(existsSync(path), `Missing install icon: ${icon.src}`).toBe(true);
      const png = readFileSync(path);
      expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(png.readUInt32BE(16)).toBe(size);
      expect(png.readUInt32BE(20)).toBe(size);
    }
  });

  it('uses the Apañao lunchbox rather than the Vite favicon', () => {
    expect(html).toMatch(/href="\/favicon\.svg"/);
    const favicon = readFileSync(resolve(publicDir, 'favicon.svg'), 'utf8');
    expect(favicon).toContain('<svg');
    expect(favicon).not.toContain('#863bff');
    expect(favicon).toContain('#344c3b');
  });
});
