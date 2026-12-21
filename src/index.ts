import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres/neon-http";
import { cardsTable, decksTable } from "./db/schema";

config({ path: ".env.local" });
config();
 
const db = drizzle(process.env.DATABASE_URL!);

async function main() {
  const newDeck: typeof decksTable.$inferInsert = {
    userId: "user_example_123",
    name: "Indonesian from English",
    description: "Basic Indonesian vocabulary",
  };

  const [deck] = await db.insert(decksTable).values(newDeck).returning();
  console.log("New deck created:", deck);

  const newCards: (typeof cardsTable.$inferInsert)[] = [
    { deckId: deck.id, front: "Dog", back: "Anjing" },
    { deckId: deck.id, front: "Cat", back: "Kucing" },
  ];

  const insertedCards = await db
    .insert(cardsTable)
    .values(newCards)
    .returning();
  console.log("New cards created:", insertedCards);

  const deckCards = await db
    .select()
    .from(cardsTable)
    .where(eq(cardsTable.deckId, deck.id));
  console.log("Cards in deck:", deckCards);

  await db
    .update(cardsTable)
    .set({ back: "Anjing (dog)" })
    .where(eq(cardsTable.id, insertedCards[0].id));
  console.log("Card updated!");

  await db.delete(decksTable).where(eq(decksTable.id, deck.id));
  console.log("Deck (and its cards) deleted!");
}

main();
