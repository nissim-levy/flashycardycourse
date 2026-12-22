"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { deleteCard, insertCards, updateCard } from "@/db/queries/cards";
import { updateDeck } from "@/db/queries/decks";
import {
  createCardSchema,
  deleteCardSchema,
  updateCardSchema,
  updateDeckSchema,
  type CreateCardInput,
  type DeleteCardInput,
  type UpdateCardInput,
  type UpdateDeckInput,
} from "./schemas";

export async function editDeck(input: UpdateDeckInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const data = updateDeckSchema.parse(input);
  const updated = await updateDeck(data.deckId, userId, {
    name: data.name,
    description: data.description || null,
  });

  if (!updated) {
    throw new Error("Deck not found");
  }

  revalidatePath(`/decks/${data.deckId}`);
  revalidatePath("/dashboard");
  return updated;
}

export async function createCard(input: CreateCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const data = createCardSchema.parse(input);
  const inserted = await insertCards(data.deckId, userId, [
    { front: data.front, back: data.back },
  ]);

  if (!inserted) {
    throw new Error("Deck not found");
  }

  revalidatePath(`/decks/${data.deckId}`);
  return inserted[0];
}

export async function editCard(input: UpdateCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const data = updateCardSchema.parse(input);
  const updated = await updateCard(data.cardId, userId, {
    front: data.front,
    back: data.back,
  });

  if (!updated) {
    throw new Error("Card not found");
  }

  revalidatePath(`/decks/${data.deckId}`);
  return updated;
}

export async function removeCard(input: DeleteCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const data = deleteCardSchema.parse(input);
  const deleted = await deleteCard(data.cardId, userId);

  if (!deleted) {
    throw new Error("Card not found");
  }

  revalidatePath(`/decks/${data.deckId}`);
  return deleted;
}
