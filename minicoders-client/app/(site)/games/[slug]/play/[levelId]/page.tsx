import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Loader2 } from "lucide-react";

import { LevelPlayer } from "@/components/games/level-player";
import { PlatformerPlayer } from "@/components/games/platformer/platformer-player";
import { getGameLevel } from "@/services/gamesApi";
import type { GameLevelDetail } from "@/utils/types";

export const metadata: Metadata = {
  title: "Play | MiniCoders",
  description:
    "Write JavaScript commands to guide your character through the level.",
};

export default function PlayGameLevelPage({
  params,
}: {
  params: Promise<{ slug: string; levelId: string }>;
}) {
  return (
    <Suspense fallback={<PlaySkeleton />}>
      <PlayContent params={params} />
    </Suspense>
  );
}

async function PlayContent({
  params,
}: {
  params: Promise<{ slug: string; levelId: string }>;
}) {
  const { slug, levelId } = await params;

  let level: GameLevelDetail | null = null;
  let errorMessage: string | null = null;

  try {
    level = await getGameLevel(slug, levelId);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load the level";
  }

  if (errorMessage || !level) {
    return (
      <main className="min-h-screen bg-background px-3 py-10 text-foreground sm:px-5">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-border bg-card px-6 py-20 text-center">
            <AlertCircle className="mx-auto mb-3 size-9 text-destructive" />
            <h1 className="text-lg font-semibold">Unable to start this level</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMessage ?? "Something went wrong. Please try again."}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/games/${slug}`}
                className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Back to levels
              </Link>
              <Link
                href="/games"
                className="text-sm font-medium text-brand-purple-text hover:underline"
              >
                All games
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return level.kind === "platformer" ? (
    <PlatformerPlayer key={level.id} level={level} />
  ) : (
    <LevelPlayer key={level.id} level={level} />
  );
}

function PlaySkeleton() {
  return (
    <main className="min-h-screen bg-background px-3 py-6 sm:px-5">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-4 h-10 w-72 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-4 xl:grid-cols-[310px_minmax(0,1fr)_440px]">
          <div className="h-[520px] animate-pulse rounded-2xl bg-muted/60" />
          <div className="h-[520px] animate-pulse rounded-2xl bg-muted/60" />
          <div className="h-[520px] animate-pulse rounded-2xl bg-muted/60" />
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading the adventure...
      </div>
    </main>
  );
}
