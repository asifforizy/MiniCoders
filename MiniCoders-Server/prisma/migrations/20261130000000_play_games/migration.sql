-- CreateTable
CREATE TABLE "games" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "coverIcon" TEXT NOT NULL DEFAULT 'map',
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_levels" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "mission" TEXT NOT NULL,
    "hints" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "map" JSONB NOT NULL,
    "objectives" JSONB NOT NULL,
    "commands" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "starterCode" TEXT NOT NULL,
    "commandLimit" INTEGER NOT NULL DEFAULT 80,
    "xpReward" INTEGER NOT NULL DEFAULT 100,
    "coinPoints" INTEGER NOT NULL DEFAULT 10,
    "clearBonus" INTEGER NOT NULL DEFAULT 50,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "game_levels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_progress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "coinsCollected" INTEGER NOT NULL DEFAULT 0,
    "xpEarned" INTEGER NOT NULL DEFAULT 0,
    "bestScore" INTEGER NOT NULL DEFAULT 0,
    "bestSteps" INTEGER,
    "completedAt" TIMESTAMP(3),
    "lastPlayedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "game_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_attempts" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "actions" JSONB NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "coinsCollected" INTEGER NOT NULL DEFAULT 0,
    "steps" INTEGER NOT NULL DEFAULT 0,
    "score" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "game_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "games_slug_key" ON "games"("slug");

-- CreateIndex
CREATE INDEX "games_is_published_idx" ON "games"("isPublished");

-- CreateIndex
CREATE UNIQUE INDEX "game_levels_game_id_order_key" ON "game_levels"("gameId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "game_levels_game_id_slug_key" ON "game_levels"("gameId", "slug");

-- CreateIndex
CREATE INDEX "game_levels_game_id_idx" ON "game_levels"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "game_progress_user_id_level_id_key" ON "game_progress"("userId", "levelId");

-- CreateIndex
CREATE INDEX "game_progress_user_id_completed_idx" ON "game_progress"("userId", "completed");

-- CreateIndex
CREATE INDEX "game_attempts_user_id_level_id_created_at_idx" ON "game_attempts"("userId", "levelId", "createdAt");

-- AddForeignKey
ALTER TABLE "game_levels" ADD CONSTRAINT "game_levels_game_id_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_progress" ADD CONSTRAINT "game_progress_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_progress" ADD CONSTRAINT "game_progress_level_id_fkey" FOREIGN KEY ("levelId") REFERENCES "game_levels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_attempts" ADD CONSTRAINT "game_attempts_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_attempts" ADD CONSTRAINT "game_attempts_level_id_fkey" FOREIGN KEY ("levelId") REFERENCES "game_levels"("id") ON DELETE CASCADE ON UPDATE CASCADE;
