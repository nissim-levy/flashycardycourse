import { z } from "zod";

export const createDeckSchema = z.object({
  name: z.string().trim().min(1, "Title is required").max(255),
  description: z.string().trim().max(500),
});

export const deleteDeckSchema = z.object({
  deckId: z.number().int().positive(),
});

export type CreateDeckInput = z.infer<typeof createDeckSchema>;
export type DeleteDeckInput = z.infer<typeof deleteDeckSchema>;
