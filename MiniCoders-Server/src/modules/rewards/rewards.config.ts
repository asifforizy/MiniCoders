import { Difficulty } from "../../../prisma/generated/prisma/enums";

export const PLAYER_LEVELS = [
  { level: 1, title: "Curious Cub", minXp: 0 },
  { level: 2, title: "Code Scout", minXp: 100 },
  { level: 3, title: "Loop Ranger", minXp: 300 },
  { level: 4, title: "Bug Hunter", minXp: 600 },
  { level: 5, title: "Logic Wizard", minXp: 1000 },
  { level: 6, title: "Pixel Pioneer", minXp: 1500 },
  { level: 7, title: "Algorithm Ace", minXp: 2200 },
  { level: 8, title: "Code Champion", minXp: 3000 },
  { level: 9, title: "Master Coder", minXp: 4000 },
  { level: 10, title: "MiniCoders Legend", minXp: 5200 },
] as const;

export const PROBLEM_NO_HINT_BONUS = 25;

export const PROBLEM_COIN_REWARDS: Record<Difficulty, number> = {
  [Difficulty.EASY]: 10,
  [Difficulty.MEDIUM]: 20,
  [Difficulty.HARD]: 35,
  [Difficulty.EXPERT]: 50,
};

export type RewardProfile = {
  xp: number;
  coins: number;
  level: number;
  levelTitle: string;
  levelMinXp: number;
  nextLevel: number | null;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
};

export const buildRewardProfile = (user: {
  xp: number;
  coins: number;
}): RewardProfile => {
  const xp = Math.max(0, user.xp);
  let currentIndex = 0;

  for (let index = 0; index < PLAYER_LEVELS.length; index += 1) {
    const entry = PLAYER_LEVELS[index];

    if (entry && xp >= entry.minXp) {
      currentIndex = index;
    }
  }

  const current = PLAYER_LEVELS[currentIndex] ?? PLAYER_LEVELS[0];
  const next = PLAYER_LEVELS[currentIndex + 1] ?? null;
  const xpIntoLevel = xp - current.minXp;
  const xpForNextLevel = next ? next.minXp - current.minXp : 0;

  return {
    xp,
    coins: Math.max(0, user.coins),
    level: current.level,
    levelTitle: current.title,
    levelMinXp: current.minXp,
    nextLevel: next?.level ?? null,
    nextLevelXp: next?.minXp ?? null,
    xpIntoLevel,
    xpForNextLevel,
    progressPercent: next
      ? Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100))
      : 100,
  };
};
