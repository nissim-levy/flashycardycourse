import { auth } from "@clerk/nextjs/server";
import {
  ArrowDownZA,
  ArrowLeft,
  ArrowUpAZ,
  GraduationCap,
} from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCardsByDeckId } from "@/db/queries/cards";
import { getDeckById } from "@/db/queries/decks";
import { AddCardDialog } from "./add-card-dialog";
import { DeleteCardDialog } from "./delete-card-dialog";
import { EditCardDialog } from "./edit-card-dialog";
import { EditDeckDialog } from "./edit-deck-dialog";

export const instant = false;

export default async function DeckPage({
  params,
  searchParams,
}: {
  params: Promise<{ deckId: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const [{ deckId }, { sort }] = await Promise.all([params, searchParams]);
  const parsedDeckId = Number(deckId);

  if (!Number.isInteger(parsedDeckId) || parsedDeckId <= 0) {
    notFound();
  }

  const deck = await getDeckById(parsedDeckId, userId);

  if (!deck) {
    notFound();
  }

  const sortOrder = sort === "desc" ? "desc" : "asc";
  const nextSortOrder = sortOrder === "asc" ? "desc" : "asc";
  const cards = await getCardsByDeckId(deck.id, userId, sortOrder);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <div>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/dashboard" />}
          className="mb-4 -ml-2"
        >
          <ArrowLeft />
          Back to Dashboard
        </Button>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{deck.name}</h1>
            {deck.description && (
              <p className="mt-1 text-muted-foreground">{deck.description}</p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              {cards.length} {cards.length === 1 ? "card" : "cards"} · Updated{" "}
              {deck.updatedAt.toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/decks/${deck.id}?sort=${nextSortOrder}`} />}
              aria-label={`Sort cards ${nextSortOrder === "asc" ? "ascending (A to Z)" : "descending (Z to A)"}`}
            >
              {sortOrder === "asc" ? <ArrowUpAZ /> : <ArrowDownZA />}
              {sortOrder === "asc" ? "A–Z" : "Z–A"}
            </Button>
            <EditDeckDialog deck={deck} />
            <AddCardDialog deckId={deck.id} />
            {cards.length > 0 && (
              <Button
                nativeButton={false}
                render={<Link href={`/decks/${deck.id}/study`} />}
              >
                <GraduationCap />
                Study
              </Button>
            )}
          </div>
        </div>
      </div>

      {cards.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No cards yet</CardTitle>
            <CardDescription>
              This deck doesn&apos;t have any flashcards yet. Click &ldquo;Add
              Card&rdquo; to create your first one.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Card key={card.id} className="flex flex-col justify-between">
              <CardHeader>
                <CardDescription>Front</CardDescription>
                <CardTitle className="text-base">{card.front}</CardTitle>
                <CardAction className="flex items-center gap-1">
                  <EditCardDialog card={card} />
                  <DeleteCardDialog cardId={card.id} deckId={deck.id} />
                </CardAction>
              </CardHeader>
              <CardContent className="border-t pt-4">
                <p className="text-xs text-muted-foreground">Back</p>
                <p className="mt-1 text-sm">{card.back}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
