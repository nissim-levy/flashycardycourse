"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { deleteDeck, insertDeck } from "@/db/queries/decks";
import {
  createDeckSchema,
  deleteDeckSchema,
  type CreateDeckInput,
  type DeleteDeckInput,
} from "./schemas";

export async function createDeck(input: CreateDeckInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const data = createDeckSchema.parse(input);
  const deck = await insertDeck({
    userId,
    name: data.name,
    description: data.description || null,
  });

  revalidatePath("/dashboard");
  return deck;
}

export async function removeDeck(input: DeleteDeckInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const data = deleteDeckSchema.parse(input);
  const deleted = await deleteDeck(data.deckId, userId);

  if (!deleted) {
    throw new Error("Deck not found");
  }

  revalidatePath("/dashboard");
  revalidatePath(`/decks/${data.deckId}`);
  return deleted;
}
