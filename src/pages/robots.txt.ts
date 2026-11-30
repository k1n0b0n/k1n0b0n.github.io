import type { APIRoute } from 'astro';

const ASSISTANT_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
];

export const GET: APIRoute = ({ site }) => {
  // Les variantes du pavage (/motif/) sont des fragments servis au script, pas des pages.
  const regles = ['Allow: /', 'Disallow: /motif/'];
  const lines = ['User-agent: *', ...regles];
  for (const bot of ASSISTANT_BOTS) {
    lines.push('', `User-agent: ${bot}`, ...regles);
  }
  if (site) {
    lines.push('', `Sitemap: ${new URL('sitemap-index.xml', site).href}`);
  }
  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
