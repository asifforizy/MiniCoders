-- CreateEnum
CREATE TYPE "RewardSource" AS ENUM ('GAME_LEVEL', 'PROBLEM_SOLVED', 'SHOP_PURCHASE');

-- AlterTable
ALTER TABLE "game_levels" ADD COLUMN     "noHintBonus" INTEGER NOT NULL DEFAULT 25;

-- AlterTable
ALTER TABLE "game_progress" ADD COLUMN     "hintUsed" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "problem_progress" ADD COLUMN     "hintUsed" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "coins" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "xp" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "reward_items" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "cost" INTEGER NOT NULL,
    "icon" TEXT NOT NULL DEFAULT 'gift',
    "category" TEXT NOT NULL DEFAULT 'cosmetic',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reward_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_purchases" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "cost" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reward_purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reward_transactions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "xpDelta" INTEGER NOT NULL DEFAULT 0,
    "coinDelta" INTEGER NOT NULL DEFAULT 0,
    "xpBalance" INTEGER NOT NULL,
    "coinBalance" INTEGER NOT NULL,
    "source" "RewardSource" NOT NULL,
    "referenceId" TEXT,
    "description" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reward_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "reward_items_slug_key" ON "reward_items"("slug");

-- CreateIndex
CREATE INDEX "reward_items_isActive_sortOrder_idx" ON "reward_items"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "reward_purchases_userId_createdAt_idx" ON "reward_purchases"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "reward_purchases_userId_itemId_key" ON "reward_purchases"("userId", "itemId");

-- CreateIndex
CREATE UNIQUE INDEX "reward_transactions_idempotencyKey_key" ON "reward_transactions"("idempotencyKey");

-- CreateIndex
CREATE INDEX "reward_transactions_userId_createdAt_idx" ON "reward_transactions"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "reward_transactions_userId_source_idx" ON "reward_transactions"("userId", "source");

-- RenameForeignKey
ALTER TABLE "game_attempts" RENAME CONSTRAINT "game_attempts_level_id_fkey" TO "game_attempts_levelId_fkey";

-- RenameForeignKey
ALTER TABLE "game_attempts" RENAME CONSTRAINT "game_attempts_user_id_fkey" TO "game_attempts_userId_fkey";

-- RenameForeignKey
ALTER TABLE "game_levels" RENAME CONSTRAINT "game_levels_game_id_fkey" TO "game_levels_gameId_fkey";

-- RenameForeignKey
ALTER TABLE "game_progress" RENAME CONSTRAINT "game_progress_level_id_fkey" TO "game_progress_levelId_fkey";

-- RenameForeignKey
ALTER TABLE "game_progress" RENAME CONSTRAINT "game_progress_user_id_fkey" TO "game_progress_userId_fkey";

-- AddForeignKey
ALTER TABLE "reward_purchases" ADD CONSTRAINT "reward_purchases_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_purchases" ADD CONSTRAINT "reward_purchases_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "reward_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reward_transactions" ADD CONSTRAINT "reward_transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "game_attempts_user_id_level_id_created_at_idx" RENAME TO "game_attempts_userId_levelId_createdAt_idx";

-- RenameIndex
ALTER INDEX "game_levels_game_id_idx" RENAME TO "game_levels_gameId_idx";

-- RenameIndex
ALTER INDEX "game_levels_game_id_order_key" RENAME TO "game_levels_gameId_order_key";

-- RenameIndex
ALTER INDEX "game_levels_game_id_slug_key" RENAME TO "game_levels_gameId_slug_key";

-- RenameIndex
ALTER INDEX "game_progress_user_id_completed_idx" RENAME TO "game_progress_userId_completed_idx";

-- RenameIndex
ALTER INDEX "game_progress_user_id_level_id_key" RENAME TO "game_progress_userId_levelId_key";

-- RenameIndex
ALTER INDEX "games_is_published_idx" RENAME TO "games_isPublished_idx";
