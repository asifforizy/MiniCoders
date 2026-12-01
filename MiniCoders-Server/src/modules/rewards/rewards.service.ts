import httpStatus from "http-status";

import { Prisma } from "../../../prisma/generated/prisma/client";
import {
  RewardSource,
  type Difficulty,
} from "../../../prisma/generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import {
  PROBLEM_COIN_REWARDS,
  PROBLEM_NO_HINT_BONUS,
  buildRewardProfile,
} from "./rewards.config";

type Tx = Prisma.TransactionClient;

type AwardRewardsInput = {
  userId: string;
  xpDelta: number;
  coinDelta: number;
  source: RewardSource;
  referenceId?: string | null;
  description: string;
  idempotencyKey: string;
  metadata?: Prisma.InputJsonValue;
};

type GameRewardLevel = {
  id: string;
  slug: string;
  title: string;
  xpReward: number;
  coinPoints: number;
  noHintBonus: number;
  game: {
    slug: string;
    title: string;
  };
};

type ProblemRewardProblem = {
  id: string;
  slug: string;
  title: string;
  points: number;
  difficulty: Difficulty;
};

const isUniqueConstraintError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

const getRewardState = async (tx: Tx, userId: string) => {
  const user = await tx.user.findUnique({
    where: { id: userId },
    select: { xp: true, coins: true },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  return user;
};

const awardRewards = async (tx: Tx, input: AwardRewardsInput) => {
  const existing = await tx.rewardTransaction.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
  });

  if (existing) {
    return {
      awarded: false,
      alreadyClaimed: true,
      transaction: existing,
      profile: buildRewardProfile({
        xp: existing.xpBalance,
        coins: existing.coinBalance,
      }),
    };
  }

  const user = await getRewardState(tx, input.userId);
  const nextCoins = user.coins + input.coinDelta;

  if (nextCoins < 0) {
    throw new AppError(httpStatus.BAD_REQUEST, "Not enough coins");
  }

  const updated = await tx.user.update({
    where: { id: input.userId },
    data: {
      xp: { increment: input.xpDelta },
      coins: { increment: input.coinDelta },
    },
    select: { xp: true, coins: true },
  });

  const transaction = await tx.rewardTransaction.create({
    data: {
      userId: input.userId,
      xpDelta: input.xpDelta,
      coinDelta: input.coinDelta,
      xpBalance: updated.xp,
      coinBalance: updated.coins,
      source: input.source,
      referenceId: input.referenceId ?? null,
      description: input.description,
      idempotencyKey: input.idempotencyKey,
      metadata: input.metadata,
    },
  });

  return {
    awarded: true,
    alreadyClaimed: false,
    transaction,
    profile: buildRewardProfile(updated),
  };
};

const claimGameLevelReward = async (
  tx: Tx,
  input: {
    userId: string;
    level: GameRewardLevel;
    coinsCollected: number;
    hintUsed: boolean;
  }
) => {
  const noHintBonus = input.hintUsed ? 0 : input.level.noHintBonus;
  const xpDelta = input.level.xpReward + noHintBonus;
  const coinDelta = input.level.coinPoints * input.coinsCollected;

  return awardRewards(tx, {
    userId: input.userId,
    xpDelta,
    coinDelta,
    source: RewardSource.GAME_LEVEL,
    referenceId: input.level.id,
    description: noHintBonus
      ? `${input.level.game.title}: ${input.level.title} cleared with no hints`
      : `${input.level.game.title}: ${input.level.title} cleared`,
    idempotencyKey: `game:${input.userId}:${input.level.id}:first-clear`,
    metadata: {
      gameSlug: input.level.game.slug,
      gameTitle: input.level.game.title,
      levelSlug: input.level.slug,
      levelTitle: input.level.title,
      coinsCollected: input.coinsCollected,
      noHintBonus,
      hintUsed: input.hintUsed,
    },
  });
};

const claimProblemReward = async (
  tx: Tx,
  input: {
    userId: string;
    problem: ProblemRewardProblem;
    hintUsed: boolean;
  }
) => {
  const noHintBonus = input.hintUsed ? 0 : PROBLEM_NO_HINT_BONUS;
  const xpDelta = input.problem.points + noHintBonus;
  const coinDelta = PROBLEM_COIN_REWARDS[input.problem.difficulty] ?? 10;

  return awardRewards(tx, {
    userId: input.userId,
    xpDelta,
    coinDelta,
    source: RewardSource.PROBLEM_SOLVED,
    referenceId: input.problem.id,
    description: noHintBonus
      ? `${input.problem.title} solved with no hints`
      : `${input.problem.title} solved`,
    idempotencyKey: `problem:${input.userId}:${input.problem.id}:first-solve`,
    metadata: {
      problemSlug: input.problem.slug,
      problemTitle: input.problem.title,
      difficulty: input.problem.difficulty,
      noHintBonus,
      hintUsed: input.hintUsed,
    },
  });
};

const getRewardProfileFromDB = async (userId: string) => {
  const [user, completedLevels, solvedProblems, purchases] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { xp: true, coins: true },
    }),
    prisma.gameProgress.count({ where: { userId, completed: true } }),
    prisma.problemProgress.count({ where: { userId, solved: true } }),
    prisma.rewardPurchase.count({ where: { userId } }),
  ]);

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  return {
    ...buildRewardProfile(user),
    stats: {
      completedLevels,
      solvedProblems,
      purchases,
    },
  };
};

const getTransactionsFromDB = async (
  userId: string,
  query: { page?: string; limit?: string; source?: string }
) => {
  const page = Math.max(parseInt(query.page ?? "1", 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(query.limit ?? "20", 10) || 20, 1),
    100
  );
  const skip = (page - 1) * limit;

  let source: RewardSource | undefined;

  if (query.source) {
    if (!Object.values(RewardSource).includes(query.source as RewardSource)) {
      throw new AppError(httpStatus.BAD_REQUEST, "Invalid reward source");
    }

    source = query.source as RewardSource;
  }

  const where = {
    userId,
    ...(source && { source }),
  };

  const [transactions, total] = await Promise.all([
    prisma.rewardTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        xpDelta: true,
        coinDelta: true,
        xpBalance: true,
        coinBalance: true,
        source: true,
        referenceId: true,
        description: true,
        metadata: true,
        createdAt: true,
      },
    }),
    prisma.rewardTransaction.count({ where }),
  ]);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    transactions,
  };
};

const getShopFromDB = async (userId: string) => {
  const [user, items, purchases] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { xp: true, coins: true },
    }),
    prisma.rewardItem.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { cost: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        cost: true,
        icon: true,
        category: true,
      },
    }),
    prisma.rewardPurchase.findMany({
      where: { userId },
      select: { itemId: true, createdAt: true },
    }),
  ]);

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  const ownedByItem = new Map(
    purchases.map((purchase) => [purchase.itemId, purchase.createdAt])
  );

  return {
    ...buildRewardProfile(user),
    items: items.map((item) => ({
      ...item,
      owned: ownedByItem.has(item.id),
      purchasedAt: ownedByItem.get(item.id) ?? null,
      canAfford: user.coins >= item.cost,
    })),
  };
};

const purchaseShopItem = async (userId: string, slug: string) => {
  const item = await prisma.rewardItem.findFirst({
    where: { slug, isActive: true },
  });

  if (!item) {
    throw new AppError(httpStatus.NOT_FOUND, "Reward item not found");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.rewardPurchase.findUnique({
        where: { userId_itemId: { userId, itemId: item.id } },
      });

      if (existing) {
        const user = await getRewardState(tx, userId);

        return {
          alreadyOwned: true,
          item,
          purchase: existing,
          profile: buildRewardProfile(user),
        };
      }

      const user = await getRewardState(tx, userId);

      if (user.coins < item.cost) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          "You do not have enough coins for this reward"
        );
      }

      const updated = await tx.user.update({
        where: { id: userId },
        data: { coins: { decrement: item.cost } },
        select: { xp: true, coins: true },
      });

      const purchase = await tx.rewardPurchase.create({
        data: {
          userId,
          itemId: item.id,
          cost: item.cost,
        },
      });

      const transaction = await tx.rewardTransaction.create({
        data: {
          userId,
          xpDelta: 0,
          coinDelta: -item.cost,
          xpBalance: updated.xp,
          coinBalance: updated.coins,
          source: RewardSource.SHOP_PURCHASE,
          referenceId: item.slug,
          description: `Purchased ${item.name}`,
          idempotencyKey: `shop:${userId}:${item.slug}`,
          metadata: {
            itemId: item.id,
            itemSlug: item.slug,
            itemName: item.name,
            cost: item.cost,
          },
        },
      });

      return {
        alreadyOwned: false,
        item,
        purchase,
        transaction,
        profile: buildRewardProfile(updated),
      };
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      const [existing, user] = await Promise.all([
        prisma.rewardPurchase.findUnique({
          where: { userId_itemId: { userId, itemId: item.id } },
        }),
        prisma.user.findUnique({
          where: { id: userId },
          select: { xp: true, coins: true },
        }),
      ]);

      if (existing && user) {
        return {
          alreadyOwned: true,
          item,
          purchase: existing,
          profile: buildRewardProfile(user),
        };
      }
    }

    throw error;
  }
};

export const rewardsService = {
  claimGameLevelReward,
  claimProblemReward,
  getRewardProfileFromDB,
  getTransactionsFromDB,
  getShopFromDB,
  purchaseShopItem,
};
