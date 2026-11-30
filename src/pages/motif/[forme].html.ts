// Variantes du pavage de l'accueil : un fichier statique par forme retenue (`/motif/<id>.html`).
// Le script du motif n'en charge qu'un, tiré au hasard à chaque affichage (voir contracts/variantes-endpoint.md).
import type { APIRoute, GetStaticPaths } from 'astro';
import { variante } from '../../lib/truchet/build';
import { FORMES_RETENUES } from '../../lib/truchet/forms';

export const getStaticPaths = (() =>
  FORMES_RETENUES.map((forme) => ({
    params: { forme: forme.id },
    props: { html: variante(forme).html },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(String(props['html']), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
