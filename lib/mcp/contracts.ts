import { z } from "zod";

const factSchema = z.strictObject({
  id: z.string().min(1),
  text: z.string().min(1),
  sourceId: z.string().min(1),
});

const sourceSchema = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  url: z.union([
    z.string().regex(/^\/(?!\/)[^\\\s]*$/),
    z.url({ protocol: /^https$/ }),
  ]),
});

export const toolResultSchema = z
  .strictObject({
    facts: z.array(factSchema),
    sources: z.array(sourceSchema),
  })
  .refine(
    ({ facts, sources }) => {
      const sourceIds = new Set(sources.map(({ id }) => id));
      return (
        sourceIds.size === sources.length &&
        new Set(facts.map(({ id }) => id)).size === facts.length &&
        facts.every(({ sourceId }) => sourceIds.has(sourceId))
      );
    },
    {
      message:
        "Fact and source IDs must be unique, and each fact must reference a source.",
    },
  );

export const profileFieldSchema = z.enum([
  "owner",
  "role",
  "focus",
  "background",
  "education",
]);

export const getProfileInputSchema = z.strictObject({
  fields: z
    .array(profileFieldSchema)
    .min(1)
    .max(profileFieldSchema.options.length)
    .refine((fields) => new Set(fields).size === fields.length, {
      message: "Profile fields must be unique.",
    })
    .meta({ uniqueItems: true })
    .describe("Distinct published profile fields to retrieve."),
});

export const getProfileOutputSchema = toolResultSchema.safeExtend({
  facts: z
    .array(factSchema.extend({ id: profileFieldSchema }))
    .max(profileFieldSchema.options.length),
  sources: z.array(sourceSchema).max(profileFieldSchema.options.length),
});

export type ProfileField = z.infer<typeof profileFieldSchema>;
