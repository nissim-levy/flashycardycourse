import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { cardsTable, decksTable } from "@/db/schema";
import { getDeckById } from "./decks";

function deckIdsOwnedBy(userId: string) {
  return db
    .select({ id: decksTable.id })
    .from(decksTable)
    .where(eq(decksTable.userId, userId));
}

export async function getCardsByDeckId(
  deckId: number,
  userId: string,
  sortOrder: "asc" | "desc" = "asc",
) {
  const order = sortOrder === "desc" ? desc : asc;

  return db
    .select()
    .from(cardsTable)
    .where(
      and(
        eq(cardsTable.deckId, deckId),
        inArray(cardsTable.deckId, deckIdsOwnedBy(userId)),
      ),
    )
    .orderBy(order(cardsTable.front), order(cardsTable.id));
}

export async function insertCards(
  deckId: number,
  userId: string,
  cards: { front: string; back: string }[],
) {
  const deck = await getDeckById(deckId, userId);
  if (!deck) return null;

  return db
    .insert(cardsTable)
    .values(cards.map((card) => ({ ...card, deckId: deck.id })))
    .returning();
}

export async function updateCard(
  cardId: number,
  userId: string,
  values: { front?: string; back?: string },
) {
  const [card] = await db
    .update(cardsTable)
    .set({ ...values, updatedAt: new Date() })
    .where(
      and(
        eq(cardsTable.id, cardId),
        inArray(cardsTable.deckId, deckIdsOwnedBy(userId)),
      ),
    )
    .returning();
  return card ?? null;
}

export async function deleteCard(cardId: number, userId: string) {
  const [card] = await db
    .delete(cardsTable)
    .where(
      and(
        eq(cardsTable.id, cardId),
        inArray(cardsTable.deckId, deckIdsOwnedBy(userId)),
      ),
    )
    .returning();
  return card ?? null;
}
