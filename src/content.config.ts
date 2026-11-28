import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import {
  educationSchema,
  experienceSchema,
  expertiseDomainSchema,
  openSourceSchema,
  profileSchema,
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
  openSource: defineCollection({
    loader: file('src/content/open-source.yaml'),
    schema: openSourceSchema,
  }),
};
