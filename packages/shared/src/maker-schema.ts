import { z } from "zod";
import { projectMinimalSchema } from "./project-schema";
import { awardedBadgeSchema, badgeKeySchema } from "./badge-schema";

/**
 * Lowercase letters, digits and single dashes — it has to survive being typed
 * into a URL and read out loud.
 */
export const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "O nome de utilizador precisa de pelo menos 3 caracteres.")
  .max(30, "O nome de utilizador é demasiado longo.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa apenas letras, números e traços.");

const socialHosts = {
  githubUrl: ["github.com", "www.github.com"],
  linkedinUrl: ["linkedin.com", "www.linkedin.com"],
  instagramUrl: ["instagram.com", "www.instagram.com"],
  discordUrl: ["discord.com", "www.discord.com", "discord.gg"],
} as const;

type MakerLink = "websiteUrl" | keyof typeof socialHosts;

export function safeMakerLink(field: MakerLink, value: string | null | undefined) {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    return null;
  }
  if (field !== "websiteUrl" && !socialHosts[field].some(host => host === url.hostname)) {
    return null;
  }
  return url.href;
}

function optionalUrl(field: MakerLink) {
  return z.string().trim().max(300).refine(
    value => !value || safeMakerLink(field, value) !== null,
    "Verifica o protocolo e o domínio do link.",
  ).nullish();
}

export const makerProfileUpdateSchema = z.object({
  handle: handleSchema.optional(),
  bio: z.string().trim().min(1).max(500).optional(),
  websiteUrl: optionalUrl("websiteUrl"),
  githubUrl: optionalUrl("githubUrl"),
  linkedinUrl: optionalUrl("linkedinUrl"),
  instagramUrl: optionalUrl("instagramUrl"),
  discordUrl: optionalUrl("discordUrl"),
});

export const makerProfileSchema = z.object({
  id: z.number(),
  handle: z.string().nullable(),
  name: z.string(),
  image: z.string().nullable(),
  bio: z.string(),
  websiteUrl: z.string().nullable(),
  githubUrl: z.string().nullable(),
  linkedinUrl: z.string().nullable(),
  instagramUrl: z.string().nullable(),
  discordUrl: z.string().nullable(),
  /** Upvotes gathered across every project this maker has published. */
  totalUpvotes: z.number(),
  projectCount: z.number(),
  /** One-based position in which this maker joined the community. */
  membershipNumber: z.number().int().positive(),
  /** Every badge this maker holds, in catalog order. */
  badges: z.array(awardedBadgeSchema),
  /** The badge shown next to their name, or null when they hide it. */
  featuredBadge: badgeKeySchema.nullable(),
  joinedAt: z.string(),
  projects: z.array(projectMinimalSchema),
  ownedProjects: z.array(projectMinimalSchema),
  collaborations: z.array(
    projectMinimalSchema.extend({ contributionRole: z.string().nullable() }),
  ),
});

/** A public maker as shown in the chronological founding-members roll. */
export const foundingMakerSchema = z.object({
  handle: z.string(),
  name: z.string(),
  image: z.string().nullable(),
  membershipNumber: z.number().int().positive(),
  featuredBadge: badgeKeySchema.nullable(),
});

export type MakerProfile = z.infer<typeof makerProfileSchema>;
export type MakerProfileUpdate = z.infer<typeof makerProfileUpdateSchema>;
export type FoundingMaker = z.infer<typeof foundingMakerSchema>;
