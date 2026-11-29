import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import {
  achievementSchema,
  contactBriefSchema,
  declarationSchema,
  educationSchema,
  experienceSchema,
  expertiseDomainSchema,
  highlightSchema,
  offerSchema,
  openSourceSchema,
  principleSchema,
  profileSchema,
  serviceSchema,
} from './lib/schemas';

export const collections = {
  profile: defineCollection({ loader: file('src/content/profile.yaml'), schema: profileSchema }),
  expertise: defineCollection({
    loader: file('src/content/expertise.yaml'),
    schema: expertiseDomainSchema,
  }),
  experiences: defineCollection({
    loader: file('src/content/experiences.yaml'),
    schema: experienceSchema,
  }),
  education: defineCollection({
    loader: file('src/content/education.yaml'),
    schema: educationSchema,
  }),
  highlights: defineCollection({
    loader: file('src/content/highlights.yaml'),
    schema: highlightSchema,
  }),
  principles: defineCollection({
    loader: file('src/content/principles.yaml'),
    schema: principleSchema,
  }),
  declaration: defineCollection({
    loader: file('src/content/declaration.yaml'),
    schema: declarationSchema,
  }),
  offer: defineCollection({ loader: file('src/content/offer.yaml'), schema: offerSchema }),
  services: defineCollection({ loader: file('src/content/services.yaml'), schema: serviceSchema }),
  achievements: defineCollection({
    loader: file('src/content/achievements.yaml'),
    schema: achievementSchema,
  }),
  contact: defineCollection({
    loader: file('src/content/contact.yaml'),
    schema: contactBriefSchema,
  }),
  openSource: defineCollection({
    loader: file('src/content/open-source.yaml'),
    schema: openSourceSchema,
  }),
};
