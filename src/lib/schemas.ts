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

export const profileSchema = z.object({
  pseudonym: nonEmpty,
  title: nonEmpty,
  location: nonEmpty,
  tagline: nonEmpty.max(200),
  summary: z.array(nonEmpty).min(1).max(3),
  links: z.array(linkSchema).min(1),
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
});

export type Profile = z.infer<typeof profileSchema>;
export type ExpertiseDomain = z.infer<typeof expertiseDomainSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type OpenSourceContribution = z.infer<typeof openSourceSchema>;
