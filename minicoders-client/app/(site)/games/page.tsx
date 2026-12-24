import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Gamepad2 } from "lucide-react";

import { AdventureMap } from "@/components/games/adventure-map";
import {
  AdventureHero,
  ContinuePlaying,
  FeaturedAdventure,
  HowItWorksStrip,
  NewAdventures,
} from "@/components/games/discovery";
import { getGames } from "@/services/gamesApi";
import type { GamesData } from "@/utils/types";

export const metadata: Metadata = {
  title: "Games | MiniCoders",
  description:
    "Step into hand-built coding adventure worlds. Write real JavaScript to guide a hero, pilot a robot or cast spells, and learn programming by playing.",
};

export default function GamesPage() {
  return (
    <Suspense fallback={<GamesSkeleton />}>
      <GamesContent />
    </Suspense>
  );
}

async function GamesContent() {
  let data: GamesData | null = null;
  let errorMessage: string | null = null;

  try {
    data = await getGames();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Failed to load games";
  }

  if (errorMessage || !data) {
    return (
      <main className="min-h-screen bg-background px-3 py-10 text-foreground sm:px-5">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border-2 border-border bg-card px-6 py-20 text-center">
            <AlertCircle className="mx-auto mb-3 size-9 text-destructive" />
            <h1 className="text-lg font-semibold">Unable to load games</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {errorMessage ?? "Something went wrong. Please try again."}
            </p>
            <Link
              href="/games"
              className="mt-5 inline-block text-sm font-medium text-brand-purple-text hover:underline"
            >
              Try again
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const games = data.games;
  const featured =
    games.find((game) => game.slug === "legends-of-code") ??
    games.find((game) => game.kind === "platformer") ??
    games[0];
  const started = games
    .filter((game) => game.isStarted || game.completedLevels > 0)
    .sort((a, b) => b.completedLevels - a.completedLevels);
  const unstarted = games.filter(
    (game) => !game.isStarted && game.completedLevels === 0,
  );

  if (games.length === 0) {
    return (
      <main className="min-h-screen bg-background px-3 py-20 text-foreground sm:px-5">
        <div className="mx-auto max-w-3xl rounded-[2rem] border-2 border-border bg-card py-20 text-center">
          <Gamepad2 className="mx-auto mb-4 size-12 text-muted-foreground" />
          <h1 className="font-heading text-2xl font-extrabold">
            New worlds are being built
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Adventures are on the way. Check back soon — your first quest is
            almost ready.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <AdventureHero startedGame={started[0]} />

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 sm:space-y-20 sm:py-16">
        {featured && <FeaturedAdventure game={featured} />}

        <AdventureMap games={games} />

        <ContinuePlaying games={games} />

        <NewAdventures games={unstarted} />

        <HowItWorksStrip />
      </div>
    </main>
  );
}

function GamesSkeleton() {
  return (
    <main className="min-h-screen bg-background">
      <div className="h-[440px] bg-code-surface" />
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-muted" />
        <div className="h-[380px] animate-pulse rounded-[2rem] bg-muted/60" />
        <div className="h-[520px] animate-pulse rounded-[2rem] bg-muted/60" />
      </div>
    </main>
  );
}
