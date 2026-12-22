"use client";

import { useState, useTransition } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { editCard } from "./actions";
import { updateCardSchema } from "./schemas";

export function EditCardDialog({
  card,
}: {
  card: { id: number; deckId: number; front: string; back: string };
}) {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState(card.front);
  const [back, setBack] = useState(card.back);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setFront(card.front);
      setBack(card.back);
      setError(null);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const parsed = updateCardSchema.safeParse({
      cardId: card.id,
      deckId: card.deckId,
      front,
      back,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid card input");
      return;
    }

    startTransition(async () => {
      try {
        await editCard(parsed.data);
        setOpen(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update card");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Edit card"
            title="Edit card"
          />
        }
      >
        <Pencil />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Card</DialogTitle>
          <DialogDescription>
            Update the front and back of this flashcard.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor={`edit-card-front-${card.id}`}>Front</Label>
            <Textarea
              id={`edit-card-front-${card.id}`}
              value={front}
              onChange={(e) => setFront(e.target.value)}
              disabled={isPending}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`edit-card-back-${card.id}`}>Back</Label>
            <Textarea
              id={`edit-card-back-${card.id}`}
              value={back}
              onChange={(e) => setBack(e.target.value)}
              disabled={isPending}
              required
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
