import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { decksTable } from "@/db/schema";

export async function getDecksByUserId(userId: string) {
  return db
    .select()
    .from(decksTable)
    .where(eq(decksTable.userId, userId))
    .orderBy(desc(decksTable.updatedAt));
}

export async function getDeckById(deckId: number, userId: string) {
  const [deck] = await db
    .select()
    .from(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)));
  return deck ?? null;
}

export async function insertDeck(values: {
  userId: string;
  name: string;
  description?: string | null;
}) {
  const [deck] = await db.insert(decksTable).values(values).returning();
  return deck;
}

export async function updateDeck(
  deckId: number,
  userId: string,
  values: { name: string; description: string | null },
) {
  const [deck] = await db
    .update(decksTable)
    .set({ ...values, updatedAt: new Date() })
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)))
    .returning();
  return deck ?? null;
}

export async function deleteDeck(deckId: number, userId: string) {
  const [deck] = await db
    .delete(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)))
    .returning();
  return deck ?? null;
}
