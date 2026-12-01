import httpStatus from "http-status";

import { Prisma } from "../../../prisma/generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { rewardsService } from "../rewards/rewards.service";
import { simulateTreasureLevel } from "./games.engine";
import type {
  GameObjectives,
  GameMapConfig,
  PlatformerTranscript,
} from "./games.interface";
import { parseGameCode } from "./games.parser";
import { simulateRobotLevel } from "./games.robot.engine";
import { simulateWizardLevel } from "./games.wizard.engine";
import { simulateWarriorLevel } from "./games.warrior.engine";
import { validatePlatformerRun } from "./games.platformer";

const isUniqueConstraintError = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

const levelConfigSelect = {
  id: true,
  gameId: true,
  order: true,
  slug: true,
  title: true,
  summary: true,
  mission: true,
  hints: true,
  map: true,
  objectives: true,
  commands: true,
  starterCode: true,
  commandLimit: true,
  xpReward: true,
  coinPoints: true,
  clearBonus: true,
  noHintBonus: true,
} satisfies Prisma.GameLevelSelect;

const progressSelect = {
  levelId: true,
  completed: true,
  hintUsed: true,
  attempts: true,
  coinsCollected: true,
  xpEarned: true,
  bestScore: true,
  bestSteps: true,
  completedAt: true,
  lastPlayedAt: true,
} satisfies Prisma.GameProgressSelect;

type ProgressRecord = {
  levelId: string;
  completed: boolean;
  hintUsed: boolean;
  attempts: number;
  coinsCollected: number;
  xpEarned: number;
  bestScore: number;
  bestSteps: number | null;
  completedAt: Date | null;
  lastPlayedAt: Date | null;
};

const serializeProgress = (progress: ProgressRecord) => ({
  levelId: progress.levelId,
  completed: progress.completed,
  hintUsed: progress.hintUsed,
  attempts: progress.attempts,
  coinsCollected: progress.coinsCollected,
  xpEarned: progress.xpEarned,
  bestScore: progress.bestScore,
  bestSteps: progress.bestSteps,
  completedAt: progress.completedAt,
  lastPlayedAt: progress.lastPlayedAt,
});

const asMap = (value: Prisma.JsonValue): GameMapConfig =>
  value as unknown as GameMapConfig;

const asObjectives = (value: Prisma.JsonValue): GameObjectives =>
  value as unknown as GameObjectives;

const getGamesFromDB = async (userId?: string) => {
  const games = await prisma.game.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      tagline: true,
      description: true,
      coverIcon: true,
      kind: true,
      createdAt: true,
      levels: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          order: true,
          slug: true,
          title: true,
          xpReward: true,
        },
      },
    },
  });

  const records: ProgressRecord[] = userId
    ? await prisma.gameProgress.findMany({
        where: {
          userId,
          level: { game: { isPublished: true } },
        },
        select: progressSelect,
      })
    : [];

  const byLevel = new Map(records.map((record) => [record.levelId, record]));

  return {
    games: games.map((game) => {
      const levelIds = new Set(game.levels.map((level) => level.id));
      const gameRecords = records.filter((record) => levelIds.has(record.levelId));
      const completedLevels = gameRecords.filter((record) => record.completed).length;
      const earnedXp = gameRecords.reduce(
        (total, record) => total + record.xpEarned,
        0
      );
      const bestScore = gameRecords.reduce(
        (best, record) => Math.max(best, record.bestScore),
        0
      );

      return {
        id: game.id,
        slug: game.slug,
        title: game.title,
        tagline: game.tagline,
        description: game.description,
        coverIcon: game.coverIcon,
        kind: game.kind,
        totalLevels: game.levels.length,
        completedLevels,
        earnedXp,
        bestScore,
        isStarted: gameRecords.length > 0,
        levels: game.levels,
      };
    }),
  };
};

const getGameBySlugFromDB = async (slug: string, userId?: string) => {
  const game = await prisma.game.findFirst({
    where: { slug, isPublished: true },
    select: {
      id: true,
      slug: true,
      title: true,
      tagline: true,
      description: true,
      coverIcon: true,
      kind: true,
      createdAt: true,
      levels: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          order: true,
          slug: true,
          title: true,
          summary: true,
          mission: true,
          objectives: true,
          commands: true,
          starterCode: true,
          commandLimit: true,
          xpReward: true,
          coinPoints: true,
          clearBonus: true,
          noHintBonus: true,
        },
      },
    },
  });

  if (!game) {
    throw new AppError(httpStatus.NOT_FOUND, "Game not found");
  }

  const records: ProgressRecord[] = userId
    ? await prisma.gameProgress.findMany({
        where: {
          userId,
          levelId: { in: game.levels.map((level) => level.id) },
        },
        select: progressSelect,
      })
    : [];

  const byLevel = new Map(records.map((record) => [record.levelId, record]));
  let previousCompleted = true;

  const levels = game.levels.map((level) => {
    const progress = byLevel.get(level.id);
    const unlocked = !userId || previousCompleted;
    previousCompleted = progress?.completed === true;

    return {
      id: level.id,
      order: level.order,
      slug: level.slug,
      title: level.title,
      summary: level.summary,
      mission: level.mission,
      objectives: asObjectives(level.objectives),
      commands: level.commands,
      starterCode: level.starterCode,
      commandLimit: level.commandLimit,
      xpReward: level.xpReward,
      coinPoints: level.coinPoints,
      clearBonus: level.clearBonus,
      noHintBonus: level.noHintBonus,
      unlocked,
      completed: progress?.completed ?? false,
      attempts: progress?.attempts ?? 0,
      coinsCollected: progress?.coinsCollected ?? 0,
      xpEarned: progress?.xpEarned ?? 0,
      bestScore: progress?.bestScore ?? 0,
      bestSteps: progress?.bestSteps ?? null,
      progress: progress ? serializeProgress(progress) : null,
    };
  });

  return {
    ...game,
    levels,
    totalLevels: levels.length,
    completedLevels: levels.filter((level) => level.completed).length,
    isAuthenticated: Boolean(userId),
  };
};

const findLevelForPlay = async (
  gameSlug: string,
  levelIdOrSlug: string,
  userId?: string
) => {
  const game = await prisma.game.findFirst({
    where: { slug: gameSlug, isPublished: true },
    select: {
      id: true,
      slug: true,
      title: true,
      kind: true,
      levels: {
        orderBy: { order: "asc" },
        select: levelConfigSelect,
      },
    },
  });

  if (!game) {
    throw new AppError(httpStatus.NOT_FOUND, "Game not found");
  }

  const level = game.levels.find(
    (entry) => entry.id === levelIdOrSlug || entry.slug === levelIdOrSlug
  );

  if (!level) {
    throw new AppError(httpStatus.NOT_FOUND, "Level not found");
  }

  if (userId) {
    const previousLevelIds = game.levels
      .filter((entry) => entry.order < level.order)
      .map((entry) => entry.id);

    if (previousLevelIds.length > 0) {
      const completedCount = await prisma.gameProgress.count({
        where: {
          userId,
          levelId: { in: previousLevelIds },
          completed: true,
        },
      });

      if (completedCount < previousLevelIds.length) {
        throw new AppError(
          httpStatus.FORBIDDEN,
          "Finish the earlier levels before playing this one."
        );
      }
    }
  }

  return { game, level };
};

const getGameLevelFromDB = async (
  gameSlug: string,
  levelIdOrSlug: string,
  userId?: string
) => {
  const { game, level } = await findLevelForPlay(
    gameSlug,
    levelIdOrSlug,
    userId
  );

  const progress = userId
    ? await prisma.gameProgress.findUnique({
        where: {
          userId_levelId: { userId, levelId: level.id },
        },
        select: progressSelect,
      })
    : null;

  const nextLevel =
    game.levels.find((entry) => entry.order === level.order + 1) ?? null;

  return {
    id: level.id,
    gameId: level.gameId,
    order: level.order,
    slug: level.slug,
    title: level.title,
    summary: level.summary,
    mission: level.mission,
    map: asMap(level.map),
    objectives: asObjectives(level.objectives),
    commands: level.commands,
    starterCode: level.starterCode,
    commandLimit: level.commandLimit,
    xpReward: level.xpReward,
    coinPoints: level.coinPoints,
    clearBonus: level.clearBonus,
    noHintBonus: level.noHintBonus,
    kind: game.kind,
    game: { slug: game.slug, title: game.title, kind: game.kind },
    totalLevels: game.levels.length,
    progress: progress ? serializeProgress(progress) : null,
    nextLevel: nextLevel
      ? { slug: nextLevel.slug, title: nextLevel.title, order: nextLevel.order }
      : null,
    isAuthenticated: Boolean(userId),
  };
};

const compileLevelCode = async (
  gameSlug: string,
  levelIdOrSlug: string,
  code: string,
  userId?: string
) => {
  const { level } = await findLevelForPlay(gameSlug, levelIdOrSlug, userId);
  const program = parseGameCode(code, level.commands, level.commandLimit);

  return {
    program,
    commands: level.commands,
    commandLimit: level.commandLimit,
  };
};

const playLevelInDB = async (
  gameSlug: string,
  levelIdOrSlug: string,
  code: string,
  userId?: string,
  transcript?: PlatformerTranscript
) => {
  const { game, level } = await findLevelForPlay(
    gameSlug,
    levelIdOrSlug,
    userId
  );

  const simulationConfig = {
    map: asMap(level.map),
    objectives: asObjectives(level.objectives),
    coinPoints: level.coinPoints,
    clearBonus: level.clearBonus,
  };

  let result;

  if (game.kind === "platformer") {
    // The code panel is optional during real-time play; the run transcript is
    // the authoritative record and is validated against the level map.
    if (!transcript) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "This level needs a completed run before it can be saved."
      );
    }

    result = validatePlatformerRun(simulationConfig, transcript);
  } else {
    const program = parseGameCode(code, level.commands, level.commandLimit);

    result =
      game.kind === "robot"
        ? simulateRobotLevel(simulationConfig, program)
        : game.kind === "wizard"
          ? simulateWizardLevel(simulationConfig, program)
          : game.kind === "warrior"
            ? simulateWarriorLevel(simulationConfig, program)
            : simulateTreasureLevel(simulationConfig, program);
  }

  const actions = result.executedActions;

  const nextLevel =
    game.levels.find((entry) => entry.order === level.order + 1) ?? null;
  const nextLevelPayload = nextLevel
    ? { slug: nextLevel.slug, title: nextLevel.title, order: nextLevel.order }
    : null;

  if (!userId) {
    const potentialXp = result.completed
      ? level.xpReward + level.noHintBonus
      : 0;
    const potentialCoins = result.completed
      ? level.coinPoints * result.coinsCollected
      : 0;

    return {
      actions,
      result,
      progress: null,
      rewards: {
        xp: potentialXp,
        coins: potentialCoins,
        noHintBonus: result.completed ? level.noHintBonus : 0,
        hintUsed: false,
        firstClear: false,
        saved: false,
      },
      persisted: false,
      nextLevel: nextLevelPayload,
      nextLevelUnlocked: false,
    };
  }

  const now = new Date();
  const idempotencyKey = `game:${userId}:${level.id}:first-clear`;

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const existing = await tx.gameProgress.findUnique({
        where: { userId_levelId: { userId, levelId: level.id } },
      });

      const firstClear = result.completed && !existing?.completed;
      const hintUsed = existing?.hintUsed ?? false;
      const noHintBonus = firstClear && !hintUsed ? level.noHintBonus : 0;
      const xpGained = firstClear ? level.xpReward + noHintBonus : 0;
      const coinsGained = firstClear
        ? level.coinPoints * result.coinsCollected
        : 0;

      const progress = existing
        ? await tx.gameProgress.update({
            where: { userId_levelId: { userId, levelId: level.id } },
            data: {
              attempts: { increment: 1 },
              completed: existing.completed || result.completed,
              coinsCollected: Math.max(
                existing.coinsCollected,
                result.coinsCollected
              ),
              xpEarned: { increment: xpGained },
              bestScore: Math.max(existing.bestScore, result.score),
              bestSteps: result.completed
                ? Math.min(existing.bestSteps ?? result.steps, result.steps)
                : existing.bestSteps,
              completedAt:
                existing.completedAt ?? (result.completed ? now : null),
              lastPlayedAt: now,
            },
            select: progressSelect,
          })
        : await tx.gameProgress.create({
            data: {
              userId,
              levelId: level.id,
              attempts: 1,
              completed: result.completed,
              coinsCollected: result.coinsCollected,
              xpEarned: xpGained,
              bestScore: result.score,
              bestSteps: result.completed ? result.steps : null,
              completedAt: result.completed ? now : null,
              lastPlayedAt: now,
            },
            select: progressSelect,
          });

      await tx.gameAttempt.create({
        data: {
          userId,
          levelId: level.id,
          code,
          actions: actions as unknown as Prisma.InputJsonValue,
          completed: result.completed,
          coinsCollected: result.coinsCollected,
          steps: result.steps,
          score: result.score,
        },
      });

      const reward = firstClear
        ? await rewardsService.claimGameLevelReward(tx, {
            userId,
            level: {
              id: level.id,
              slug: level.slug,
              title: level.title,
              xpReward: level.xpReward,
              coinPoints: level.coinPoints,
              noHintBonus: level.noHintBonus,
              game: { slug: game.slug, title: game.title },
            },
            coinsCollected: result.coinsCollected,
            hintUsed,
          })
        : null;

      return {
        progress,
        firstClear,
        xpGained,
        coinsGained,
        hintUsed,
        noHintBonus,
        reward,
      };
    });

    return {
      actions,
      result,
      progress: serializeProgress(outcome.progress),
      rewards: {
        xp: outcome.xpGained,
        coins: outcome.coinsGained,
        noHintBonus: outcome.noHintBonus,
        hintUsed: outcome.hintUsed,
        firstClear: outcome.firstClear,
        saved: true,
        profile: outcome.reward?.profile ?? null,
      },
      persisted: true,
      nextLevel: nextLevelPayload,
      nextLevelUnlocked: Boolean(outcome.firstClear && nextLevelPayload),
    };
  } catch (error) {
    if (!isUniqueConstraintError(error)) {
      throw error;
    }

    const [progress, reward] = await Promise.all([
      prisma.gameProgress.findUnique({
        where: { userId_levelId: { userId, levelId: level.id } },
        select: progressSelect,
      }),
      prisma.rewardTransaction.findUnique({
        where: { idempotencyKey },
        select: { xpDelta: true, coinDelta: true },
      }),
    ]);

    return {
      actions,
      result,
      progress: progress ? serializeProgress(progress) : null,
      rewards: {
        xp: reward?.xpDelta ?? 0,
        coins: reward?.coinDelta ?? 0,
        noHintBonus: 0,
        hintUsed: progress?.hintUsed ?? false,
        firstClear: false,
        saved: true,
        profile: null,
      },
      persisted: true,
      nextLevel: nextLevelPayload,
      nextLevelUnlocked: false,
    };
  }
};

const revealLevelHintsFromDB = async (
  gameSlug: string,
  levelIdOrSlug: string,
  userId?: string
) => {
  const { level } = await findLevelForPlay(
    gameSlug,
    levelIdOrSlug,
    userId
  );

  if (userId) {
    const now = new Date();

    await prisma.gameProgress.upsert({
      where: { userId_levelId: { userId, levelId: level.id } },
      update: { hintUsed: true, lastPlayedAt: now },
      create: {
        userId,
        levelId: level.id,
        hintUsed: true,
        lastPlayedAt: now,
      },
    });
  }

  return {
    hints: level.hints,
    hintUsed: Boolean(userId),
    saved: Boolean(userId),
  };
};

export const gamesService = {
  getGamesFromDB,
  getGameBySlugFromDB,
  getGameLevelFromDB,
  compileLevelCode,
  playLevelInDB,
  revealLevelHintsFromDB,
};
