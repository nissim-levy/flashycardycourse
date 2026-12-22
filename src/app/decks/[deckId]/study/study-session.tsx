"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "cn";

type StudyCard = {
  id: number;
  front: string;
  back: string;
};

function shuffled<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function StudySession({
  deckId,
  cards,
}: {
  deckId: number;
  cards: StudyCard[];
}) {
  const [queue, setQueue] = useState(cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);

  const current = queue[index];
  const isLast = index === queue.length - 1;
  const answeredCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter(Boolean).length;
  const incorrectCount = answeredCount - correctCount;
  const skippedCount = queue.length - answeredCount;

  function startSession(nextQueue: StudyCard[]) {
    setQueue(nextQueue);
    setIndex(0);
    setFlipped(false);
    setResults({});
    setFinished(false);
  }

  function goTo(nextIndex: number) {
    if (nextIndex < 0 || nextIndex >= queue.length) return;
    setIndex(nextIndex);
    setFlipped(false);
  }

  function answer(correct: boolean) {
    if (!flipped) return;
    setResults((prev) => ({ ...prev, [current.id]: correct }));
    if (isLast) {
      setFinished(true);
    } else {
      goTo(index + 1);
    }
  }

  useEffect(() => {
    if (finished) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      const onControl = target?.closest("button, a") != null;

      switch (event.key) {
        case " ":
        case "Enter":
          if (onControl) return;
          event.preventDefault();
          setFlipped((value) => !value);
          break;
        case "ArrowLeft":
          goTo(index - 1);
          break;
        case "ArrowRight":
          goTo(index + 1);
          break;
        case "1":
          answer(false);
          break;
        case "2":
          answer(true);
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (finished) {
    const missed = queue.filter((card) => results[card.id] === false);
    const score = Math.round((correctCount / queue.length) * 100);

    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Session complete</CardTitle>
          <CardDescription>
            You got {correctCount} of {queue.length} cards right ({score}%).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-3 gap-4 text-center">
            <div className="rounded-lg border p-4">
              <dt className="text-xs text-muted-foreground">Correct</dt>
              <dd className="mt-1 text-2xl font-semibold text-green-500">
                {correctCount}
              </dd>
            </div>
            <div className="rounded-lg border p-4">
              <dt className="text-xs text-muted-foreground">Incorrect</dt>
              <dd className="mt-1 text-2xl font-semibold text-destructive">
                {incorrectCount}
              </dd>
            </div>
            <div className="rounded-lg border p-4">
              <dt className="text-xs text-muted-foreground">Skipped</dt>
              <dd className="mt-1 text-2xl font-semibold">{skippedCount}</dd>
            </div>
          </dl>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          {missed.length > 0 && (
            <Button onClick={() => startSession(missed)}>
              <RotateCcw />
              Review {missed.length} missed{" "}
              {missed.length === 1 ? "card" : "cards"}
            </Button>
          )}
          <Button variant="outline" onClick={() => startSession(cards)}>
            <RotateCcw />
            Restart deck
          </Button>
          <Button
            variant="outline"
            onClick={() => startSession(shuffled(cards))}
          >
            <Shuffle />
            Shuffle &amp; restart
          </Button>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href={`/decks/${deckId}`} />}
          >
            Back to deck
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <div className="mb-2 flex justify-between text-sm text-muted-foreground">
            <span>
              Card {index + 1} of {queue.length}
            </span>
            <span>
              <span className="text-green-500">{correctCount} right</span>
              {" · "}
              <span className="text-destructive">{incorrectCount} wrong</span>
            </span>
          </div>
          <Progress value={(answeredCount / queue.length) * 100} />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => startSession(shuffled(queue))}
          aria-label="Shuffle cards and restart session"
        >
          <Shuffle />
          Shuffle
        </Button>
      </div>

      <div
        key={current.id}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? "Show question" : "Show answer"}
        onClick={() => setFlipped((value) => !value)}
        className="group perspective-[1200px] cursor-pointer rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div
          className={cn(
            "relative grid min-h-72 transition-transform duration-500 transform-3d",
            flipped && "rotate-y-180",
          )}
        >
          <Card className="col-start-1 row-start-1 justify-center backface-hidden">
            <CardContent className="flex flex-col items-center gap-3 text-center">
              <span className="text-xs tracking-wide text-muted-foreground uppercase">
                Question
              </span>
              <p className="text-2xl font-semibold whitespace-pre-wrap">
                {current.front}
              </p>
            </CardContent>
          </Card>
          <Card className="col-start-1 row-start-1 rotate-y-180 justify-center backface-hidden">
            <CardContent className="flex flex-col items-center gap-3 text-center">
              <span className="text-xs tracking-wide text-muted-foreground uppercase">
                Answer
              </span>
              <p className="text-xl whitespace-pre-wrap">{current.back}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
        >
          <ChevronLeft />
          Previous
        </Button>

        {flipped ? (
          <div className="flex gap-2">
            <Button variant="destructive" onClick={() => answer(false)}>
              <X />
              Incorrect
            </Button>
            <Button onClick={() => answer(true)}>
              <Check />
              Correct
            </Button>
          </div>
        ) : (
          <Button onClick={() => setFlipped(true)}>Show answer</Button>
        )}

        <Button variant="ghost" onClick={() => goTo(index + 1)} disabled={isLast}>
          Next
          <ChevronRight />
        </Button>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Shortcuts: Space to flip · ← / → to navigate · 1 incorrect · 2 correct
      </p>
    </div>
  );
}
