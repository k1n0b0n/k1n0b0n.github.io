import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');

const light = tokens.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
const dark =
  tokens.match(/@media \(prefers-color-scheme: dark\)\s*\{\s*:root\s*\{([\s\S]*?)\}\s*\}/)?.[1] ??
  '';
const fond = (block: string) => block.match(/--fond:\s*(#[0-9a-fA-F]{6})/)?.[1];

const themeColor = (scheme: 'light' | 'dark') =>
  layout.match(
    new RegExp(
      `<meta name="theme-color" content="(#[0-9a-fA-F]{6})" media="\\(prefers-color-scheme: ${scheme}\\)"`,
    ),
  )?.[1];

const filesIn = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));

describe("couleur d'interface des navigateurs", () => {
  it('suit le fond du thème clair', () => {
    expect(themeColor('light')).toBe(fond(light));
  });
  it('suit le fond du thème sombre', () => {
    expect(themeColor('dark')).toBe(fond(dark));
  });
});

describe('identité « calque viridian »', () => {
  it("n'a plus l'ancien accent cobalt ni la police Geist dans le code et le manifeste", () => {
    const files = [...filesIn('src'), ...filesIn('public'), 'package.json'].filter((file) =>
      /\.(astro|ts|css|svg|json|yaml|md|mjs)$/.test(file),
    );
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(/#1f5fae|#8cc0ff|#4a82c4|geist/i);
    }
  });
  it('déclare les jetons des bandeaux et du focus sur fond d’accent dans les deux thèmes', () => {
    for (const block of [light, dark]) {
      expect(block).toMatch(/--teinte:\s*#[0-9a-fA-F]{6}/);
      expect(block).toMatch(/--focus-sur-accent:\s*#[0-9a-fA-F]{6}/);
    }
  });
});
