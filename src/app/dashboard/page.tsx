import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDecksByUserId } from "@/db/queries/decks";
import { EditDeckDialog } from "../decks/[deckId]/edit-deck-dialog";
import { CreateDeckDialog } from "./create-deck-dialog";
import { DeleteDeckDialog } from "./delete-deck-dialog";

export const instant = false;

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const decks = await getDecksByUserId(userId);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your flashcard decks and track your study progress.
          </p>
        </div>
        <CreateDeckDialog />
      </div>

      {decks.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No decks yet</CardTitle>
            <CardDescription>
              You haven&apos;t created any flashcard decks yet. Click &ldquo;New
              Deck&rdquo; to create your first one.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => (
            <Card
              key={deck.id}
              className="relative h-full transition-colors has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring hover:bg-muted/50"
            >
              <CardHeader>
                <CardTitle>
                  <Link
                    href={`/decks/${deck.id}`}
                    className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none"
                  >
                    {deck.name}
                  </Link>
                </CardTitle>
                {deck.description && (
                  <CardDescription>{deck.description}</CardDescription>
                )}
                <CardAction className="relative z-10 flex items-center gap-1">
                  <EditDeckDialog deck={deck} iconOnly />
                  <DeleteDeckDialog deck={deck} />
                </CardAction>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Updated {deck.updatedAt.toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
