import { z } from "zod";

export const createCardSchema = z.object({
  deckId: z.number().int().positive(),
  front: z.string().trim().min(1, "Front is required").max(1000),
  back: z.string().trim().min(1, "Back is required").max(1000),
});

export const updateCardSchema = z.object({
  cardId: z.number().int().positive(),
  deckId: z.number().int().positive(),
  front: z.string().trim().min(1, "Front is required").max(1000),
  back: z.string().trim().min(1, "Back is required").max(1000),
});

export const deleteCardSchema = z.object({
  cardId: z.number().int().positive(),
  deckId: z.number().int().positive(),
});

export const updateDeckSchema = z.object({
  deckId: z.number().int().positive(),
  name: z.string().trim().min(1, "Title is required").max(255),
  description: z.string().trim().max(500),
});

export type CreateCardInput = z.infer<typeof createCardSchema>;
export type UpdateCardInput = z.infer<typeof updateCardSchema>;
export type DeleteCardInput = z.infer<typeof deleteCardSchema>;
export type UpdateDeckInput = z.infer<typeof updateDeckSchema>;
