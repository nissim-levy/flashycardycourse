import { config } from "dotenv";

config({ path: ".env.local" });
config();

async function main() {
  const { insertDeck, deleteDeck } = await import("./db/queries/decks");
  const { insertCards, getCardsByDeckId, updateCard } = await import(
    "./db/queries/cards"
  );

  const userId = "user_example_123";

  const deck = await insertDeck({
    userId,
    name: "Indonesian from English",
    description: "Basic Indonesian vocabulary",
  });
  console.log("New deck created:", deck);

  const insertedCards = await insertCards(deck.id, userId, [
    { front: "Dog", back: "Anjing" },
    { front: "Cat", back: "Kucing" },
  ]);
  if (!insertedCards) throw new Error("Deck not found");
  console.log("New cards created:", insertedCards);

  const deckCards = await getCardsByDeckId(deck.id, userId);
  console.log("Cards in deck:", deckCards);

  await updateCard(insertedCards[0].id, userId, { back: "Anjing (dog)" });
  console.log("Card updated!");

  await deleteDeck(deck.id, userId);
  console.log("Deck (and its cards) deleted!");
}

main();
