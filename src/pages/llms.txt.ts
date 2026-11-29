import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildLlmsTxt } from '../lib/llms';
import { achievementListSchema, serviceListSchema } from '../lib/schemas';
import { getContactConfig } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const [profile] = await getCollection('profile');
  const [offer] = await getCollection('offer');
  const [brief] = await getCollection('contact');
  if (!profile || !offer || !brief) {
    throw new Error('Contenu introuvable pour llms.txt (src/content).');
  }
  const services = serviceListSchema
    .parse((await getCollection('services')).map((item) => item.data))
    .sort((a, b) => a.order - b.order);
  const achievements = achievementListSchema
    .parse((await getCollection('achievements')).map((item) => item.data))
    .sort((a, b) => a.order - b.order);
  const text = buildLlmsTxt({
    profile: profile.data,
    offer: offer.data,
    services,
    achievements,
    brief: brief.data,
    email: getContactConfig().email,
    siteUrl: site?.href,
  });
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
