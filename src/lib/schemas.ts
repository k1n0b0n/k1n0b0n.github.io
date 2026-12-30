import { z } from 'astro/zod';

const nonEmpty = z.string().trim().min(1);
const httpsUrl = z.url().refine((value) => value.startsWith('https://'), {
  message: 'L’URL doit commencer par https://',
});
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Mois attendu au format AAAA-MM');
const year = z.number().int().min(1000).max(9999);

export const linkSchema = z.object({
  label: nonEmpty,
  url: httpsUrl,
});

const noDuplicates = (items: string[]) => new Set(items).size === items.length;

export const profileSchema = z.object({
  name: nonEmpty.max(40),
  identityLine: nonEmpty.max(200),
  knowsAbout: z.array(nonEmpty).min(3).max(10).refine(noDuplicates, {
    message: 'Les compétences ne doivent pas contenir de doublon',
  }),
  title: nonEmpty,
  location: nonEmpty,
  tagline: nonEmpty.max(240),
  story: nonEmpty.max(320),
  since: year,
  links: z
    .array(linkSchema)
    .min(1)
    .refine((links) => links.some((link) => new URL(link.url).hostname === 'github.com'), {
      message: 'Le lien GitHub est obligatoire',
    })
    .refine(
      (links) => links.some((link) => /(^|\.)linkedin\.com$/.test(new URL(link.url).hostname)),
      {
        message: 'Le lien LinkedIn est obligatoire',
      },
    ),
});

export const expertiseDomainSchema = z.object({
  name: nonEmpty,
  skills: z
    .array(nonEmpty)
    .min(1)
    .refine((skills) => new Set(skills).size === skills.length, {
      message: 'Les compétences ne doivent pas contenir de doublon',
    }),
  order: z.number().int(),
});

export const expertiseListSchema = z.array(expertiseDomainSchema).superRefine((domains, ctx) => {
  const names = new Set<string>();
  const orders = new Set<number>();
  for (const [index, domain] of domains.entries()) {
    if (names.has(domain.name)) {
      ctx.addIssue({
        code: 'custom',
        message: `Nom en double : ${domain.name}`,
        path: [index, 'name'],
      });
    }
    if (orders.has(domain.order)) {
      ctx.addIssue({
        code: 'custom',
        message: `Ordre en double : ${domain.order}`,
        path: [index, 'order'],
      });
    }
    names.add(domain.name);
    orders.add(domain.order);
  }
});

export const experienceSchema = z
  .object({
    role: nonEmpty,
    organization: nonEmpty,
    start: month,
    end: month.optional(),
    summary: nonEmpty.max(280),
    technologies: z.array(nonEmpty).optional(),
  })
  .refine((experience) => experience.end === undefined || experience.end >= experience.start, {
    message: 'La fin doit être postérieure ou égale au début',
    path: ['end'],
  });

export const educationSchema = z
  .object({
    degree: nonEmpty,
    institution: nonEmpty,
    startYear: year,
    endYear: year,
  })
  .refine((education) => education.endYear >= education.startYear, {
    message: 'L’année de fin doit être postérieure ou égale à celle de début',
    path: ['endYear'],
  });

export const openSourceSchema = z.object({
  project: nonEmpty,
  description: nonEmpty,
  contribution: nonEmpty,
  url: httpsUrl,
  demoUrl: httpsUrl.optional(),
  image: z
    .object({
      src: z.string().startsWith('/images/'),
      alt: nonEmpty.max(160),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    })
    .optional(),
  kind: z.enum(['personal', 'contribution']),
  technologies: z
    .array(nonEmpty)
    .max(6)
    .refine((items) => new Set(items).size === items.length, {
      message: 'Les technologies ne doivent pas contenir de doublon',
    })
    .optional(),
});

export const highlightSchema = z.object({
  title: nonEmpty.max(40),
  text: nonEmpty.max(160),
  order: z.number().int(),
});

export const principleSchema = z.object({
  title: nonEmpty.max(50),
  text: nonEmpty.max(200),
  order: z.number().int(),
});

/** Liste d'entrées ordonnées : nombre dans [min, max] et ordres uniques. */
function orderedList<T extends { order: number }>(
  item: z.ZodType<T>,
  min: number,
  max: number = min,
) {
  const range = min === max ? `Exactement ${min}` : `De ${min} à ${max === Infinity ? '…' : max}`;
  return z
    .array(item)
    .min(min, `${range} entrées attendues`)
    .max(max, `${range} entrées attendues`)
    .refine((items) => new Set(items.map((entry) => entry.order)).size === items.length, {
      message: 'Les ordres doivent être uniques',
    });
}

export const highlightListSchema = orderedList(highlightSchema, 3);
export const principleListSchema = orderedList(principleSchema, 4);

export const offerSchema = z.object({
  headline: nonEmpty.max(120).refine((text) => !/freelance/i.test(text), {
    message: 'Le mot « freelance » est exclu des textes visibles',
  }),
  openness: nonEmpty.max(120),
  modes: z.array(nonEmpty).min(1).max(3),
  /** Évaluée au build : relancer le déploiement une fois la date passée. */
  validUntil: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date attendue au format AAAA-MM-JJ')
    .refine(isRealDate, { message: 'Date invalide' })
    .optional(),
});

export const serviceSchema = z.object({
  title: nonEmpty.max(50),
  need: nonEmpty.max(160),
  deliverables: z.array(nonEmpty.max(60)).min(1).max(4),
  order: z.number().int(),
});

export const achievementSchema = z
  .object({
    title: nonEmpty.max(60),
    client: nonEmpty.max(60),
    location: nonEmpty.max(40),
    start: month,
    end: month.optional(),
    need: nonEmpty.max(160),
    action: nonEmpty.max(220),
    result: nonEmpty.max(160).optional(),
    technologies: z.array(nonEmpty).min(1).max(6),
    proof: linkSchema.optional(),
    order: z.number().int(),
  })
  .refine((item) => item.end === undefined || item.end >= item.start, {
    message: 'La fin doit être postérieure ou égale au début',
    path: ['end'],
  });

export const serviceListSchema = orderedList(serviceSchema, 3, 4);
export const achievementListSchema = orderedList(achievementSchema, 3, Infinity);

export const contactStepSchema = z.object({
  title: nonEmpty.max(40),
  text: nonEmpty.max(120),
});

export const contactBriefSchema = z.object({
  headline: nonEmpty.max(80),
  pitch: nonEmpty.max(200),
  responseTime: nonEmpty.max(60),
  steps: z.array(contactStepSchema).length(3, 'Exactement 3 étapes attendues'),
  subject: nonEmpty.max(80),
  bodyPrompts: z.array(nonEmpty.max(80)).min(3).max(6),
});

const conformity = z.enum(['total', 'partial', 'none']);

function isRealDate(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const declarationSchema = z.object({
  rgaaStatus: conformity,
  rgesnStatus: conformity,
  evaluatedOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date attendue au format AAAA-MM-JJ')
    .refine(isRealDate, { message: 'Date invalide' })
    .refine((value) => value <= new Date().toISOString().slice(0, 10), {
      message: 'La date ne peut pas être postérieure à aujourd’hui',
    }),
  method: nonEmpty,
  limits: z.array(nonEmpty).optional(),
  ecoIndex: z.enum(['A', 'B', 'C', 'D', 'E', 'F', 'G']).optional(),
  ecoIndexUrl: httpsUrl.optional(),
});

export type Profile = z.infer<typeof profileSchema>;
export type ExpertiseDomain = z.infer<typeof expertiseDomainSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Highlight = z.infer<typeof highlightSchema>;
export type Principle = z.infer<typeof principleSchema>;
export type Link = z.infer<typeof linkSchema>;
export type Offer = z.infer<typeof offerSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type Achievement = z.infer<typeof achievementSchema>;
export type ContactBrief = z.infer<typeof contactBriefSchema>;
export type Declaration = z.infer<typeof declarationSchema>;
export type OpenSourceContribution = z.infer<typeof openSourceSchema>;
