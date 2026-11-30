// Script du motif livré dans la page : la source lisible (src/scripts/motif.js) est minifiée par rolldown.
// Le module virtuel évite tout chemin de fichier : le même code s'exécute sous Astro et sous Vitest.
import { rolldown } from 'rolldown';
import source from '../scripts/motif.js?raw';

/** Limite du principe I (constitution v1.4.0) : 1 Ko avant compression. */
export const MOTIF_SCRIPT_MAX_BYTES = 1024;

let cache: Promise<string> | undefined;

export function buildMotifScript(): Promise<string> {
  cache ??= (async () => {
    const entry = 'motif-entry';
    const bundle = await rolldown({
      input: entry,
      logLevel: 'silent',
      plugins: [
        {
          name: 'motif-source',
          resolveId: (id) => (id === entry ? id : null),
          load: (id) => (id === entry ? source : null),
        },
      ],
    });
    const { output } = await bundle.generate({ minify: true, format: 'iife' });
    const code = output[0]?.code.trim();
    if (!code) throw new Error('Le script du motif est vide après minification.');
    if (Buffer.byteLength(code) > MOTIF_SCRIPT_MAX_BYTES) {
      throw new Error(
        `Script du motif trop lourd : ${Buffer.byteLength(code)} o > ${MOTIF_SCRIPT_MAX_BYTES} o.`,
      );
    }
    return code;
  })();
  return cache;
}
