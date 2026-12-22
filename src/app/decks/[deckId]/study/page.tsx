import { auth } from "@clerk/nextjs/server";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCardsByDeckId } from "@/db/queries/cards";
import { getDeckById } from "@/db/queries/decks";
import { StudySession } from "./study-session";

export const instant = false;

export default async function StudyPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const { deckId } = await params;
  const parsedDeckId = Number(deckId);

  if (!Number.isInteger(parsedDeckId) || parsedDeckId <= 0) {
    notFound();
  }

  const deck = await getDeckById(parsedDeckId, userId);

  if (!deck) {
    notFound();
  }

  const cards = await getCardsByDeckId(deck.id, userId);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <div>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href={`/decks/${deck.id}`} />}
          className="mb-4 -ml-2"
        >
          <ArrowLeft />
          Back to Deck
        </Button>

        <h1 className="text-3xl font-bold tracking-tight">
          Study: {deck.name}
        </h1>
        {deck.description && (
          <p className="mt-1 text-muted-foreground">{deck.description}</p>
        )}
      </div>

      {cards.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Nothing to study yet</CardTitle>
            <CardDescription>
              This deck doesn&apos;t have any flashcards. Add some cards to the
              deck before starting a study session.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button
              nativeButton={false}
              render={<Link href={`/decks/${deck.id}`} />}
            >
              Go to Deck
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <StudySession
          deckId={deck.id}
          cards={cards.map(({ id, front, back }) => ({ id, front, back }))}
        />
      )}
    </main>
  );
}
