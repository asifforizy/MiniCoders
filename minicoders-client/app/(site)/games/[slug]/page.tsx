import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

import {
  FieldGuide,
  GameHero,
  LevelTrail,
  QuestLog,
} from "@/components/games/game-detail";
import { getGameBySlug } from "@/services/gamesApi";
import type { GameDetail } from "@/utils/types";

export const metadata: Metadata = {
  title: "Coding Adventure | MiniCoders",
  description:
    "Guide a hero or a rescue robot with real JavaScript commands.",
};

export default function GameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<GameDetailSkeleton />}>
      <GameDetailContent params={params} />
    </Suspense>
  );
}

async function GameDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let game: GameDetail | null = null;
  let errorMessage: string | null = null;

  try {
    game = await getGameBySlug(slug);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load the game";
  }

  if (errorMessage || !game) {
    return (
      <main className="min-h-screen bg-background px-3 py-10 text-foreground sm:px-5">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border-2 border-border bg-card px-6 py-20 text-center">
            <AlertCircle className="mx-auto mb-3 size-9 text-destructive" />
            <h1 className="text-lg font-semibold">Unable to load this game</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMessage ?? "Something went wrong. Please try again."}
            </p>
            <Link
              href="/games"
              className="mt-5 inline-block text-sm font-medium text-brand-purple-text hover:underline"
            >
              Back to games
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const nextLevel =
    game.levels.find((level) => level.unlocked && !level.completed) ??
    game.levels.find((level) => level.unlocked) ??
    null;

  return (
    <main className="min-h-screen bg-background pb-16 text-foreground">
      <GameHero game={game} nextLevel={nextLevel} />

      <div className="mx-auto max-w-6xl space-y-8 px-4 pt-8 sm:px-6 sm:pt-10">
        {!game.isAuthenticated ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-warning/30 bg-warning-muted px-4 py-3 text-sm font-semibold text-warning">
            <span>
              You are exploring as a guest. Every level is open, but your XP
              will not be saved.
            </span>
            <Link
              href="/login"
              className="underline underline-offset-2 hover:no-underline"
            >
              Sign in
            </Link>
          </div>
        ) : null}

        <FieldGuide game={game} />

        <QuestLog game={game} />

        <LevelTrail game={game} />
      </div>
    </main>
  );
}

function GameDetailSkeleton() {
  return (
    <main className="min-h-screen bg-background">
      <div className="h-[440px] bg-code-surface" />
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-56 animate-pulse rounded-[1.75rem] bg-muted/60" />
          <div className="h-56 animate-pulse rounded-[1.75rem] bg-muted/60" />
        </div>
        <div className="h-40 animate-pulse rounded-[1.75rem] bg-muted/60" />
        <div className="h-[420px] animate-pulse rounded-[1.75rem] bg-muted/60" />
      </div>
    </main>
  );
}
