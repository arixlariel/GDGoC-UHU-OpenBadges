import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const styleEnum = z.enum([
  'google',
  'cyber',
  'piscina',
  'nieve',
  'caramelos',
]);

const badgesCollection = defineCollection({
  loader: glob({
    pattern: '**/*.json',
    base: './src/content/badges',
    generateId: ({ entry }) => entry.replace(/\.json$/i, ''),
  }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    image: z.string(),
    criteria: z.object({
      narrative: z.string(),
    }),
    tags: z.array(z.string()).default([]),
    style: styleEnum.default('google'),
    issuerId: z.string().default('gdgoc-uhu'),
  }),
});

const assertionsCollection = defineCollection({
  loader: glob({
    pattern: '**/*.json',
    base: './src/content/assertions',
    generateId: ({ entry }) => entry.replace(/\.json$/i, ''),
  }),
  schema: z.object({
    recipient: z.object({
      name: z.string(),
      email: z.string().optional(),
      identity: z.string(),
      hashed: z.boolean().default(true),
      type: z.literal('email').default('email'),
      salt: z.string().optional(),
    }),
    badgeId: z.string(),
    role: z.string().default('Participante'),
    issuedOn: z.string(),
    expires: z.string().optional(),
    evidence: z.string().optional(),
    styleOverride: styleEnum.optional(),
    showcase: z.boolean().optional(),
    revoked: z.boolean().optional(),
    revokedAt: z.string().optional(),
    revocationReason: z.string().optional(),
  }),
});

export const collections = {
  badges: badgesCollection,
  assertions: assertionsCollection,
};
