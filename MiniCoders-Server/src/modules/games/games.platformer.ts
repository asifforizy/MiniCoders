import httpStatus from "http-status";

import { AppError } from "../../utils/AppError";
import type {
  GameMapConfig,
  GameObjectives,
  PlatformerHit,
  PlatformerTranscript,
  SimulationLogEntry,
  SimulationResult,
} from "./games.interface";

const ENEMY_HP: Record<string, number> = {
  slime: 2,
  bat: 2,
  knight: 3,
  boss: 8,
};

const MAX_SAMPLES = 6_000;
const MAX_DURATION_MS = 600_000;
const DEFAULT_TIME_LIMIT_MS = 240_000;
const MAX_HORIZONTAL_TILES_PER_SECOND = 10;
const MAX_VERTICAL_TILES_PER_SECOND = 22;
const HIT_COOLDOWN_MS = 160;

export type PlatformerConfig = {
  map: GameMapConfig;
  objectives: GameObjectives;
  coinPoints: number;
  clearBonus: number;
};

type CoinCell = { id: string; x: number; y: number };
type EnemyDef = { id: string; x: number; y: number; hp: number };

const fail = (message: string) =>
  new AppError(httpStatus.BAD_REQUEST, `Run check failed: ${message}`);

const isSolid = (grid: string[], x: number, y: number) => {
  const row = grid[y];
  if (!row || x < 0 || x >= row.length) return false;
  return row[x] === "#" || row[x] === "=";
};

const scanMap = (grid: string[]) => {
  const coins: CoinCell[] = [];
  let checkpoint: { x: number; y: number } | null = null;
  let exit: { x: number; y: number } | null = null;

  grid.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      const cell = row[x];

      if (cell === "C") coins.push({ id: `${x},${y}`, x, y });
      if (cell === "P") checkpoint = { x, y };
      if (cell === "X") exit = { x, y };
    }
  });

  return { coins, checkpoint, exit };
};

const nearestSample = (
  transcript: PlatformerTranscript,
  time: number
) => {
  let best = transcript.samples[0]!;
  let bestDelta = Number.POSITIVE_INFINITY;

  for (const sample of transcript.samples) {
    const delta = Math.abs(sample.t - time);
    if (delta < bestDelta) {
      best = sample;
      bestDelta = delta;
    }
  }

  return { sample: best!, delta: bestDelta };
};

const distance = (
  a: { x: number; y: number },
  b: { x: number; y: number }
) => Math.hypot(a.x - b.x, a.y - b.y);

const isStandingOnSolid = (grid: string[], x: number, y: number) => {
  for (const offset of [-0.3, 0, 0.3]) {
    if (
      isSolid(grid, Math.floor(x + offset), Math.floor(y + 0.45)) ||
      isSolid(grid, Math.floor(x + offset), Math.floor(y + 0.95))
    ) {
      return true;
    }
  }
  return false;
};

const requireTranscript = (
  transcript: PlatformerTranscript | undefined,
  config: PlatformerConfig
) => {
  if (!transcript || !Array.isArray(transcript.samples)) {
    throw fail("play the level first, then finish the mission.");
  }

  const grid = config.map.grid;
  const rows = grid.length;
  const columns = Math.max(...grid.map((row) => row.length), 1);
  const timeLimit = Math.min(
    config.map.timeLimitMs ?? DEFAULT_TIME_LIMIT_MS,
    MAX_DURATION_MS
  );

  if (transcript.samples.length === 0) {
    throw fail("no movement was recorded.");
  }

  if (transcript.samples.length > MAX_SAMPLES) {
    throw fail("the run was too long to check.");
  }

  if (
    typeof transcript.durationMs !== "number" ||
    !Number.isFinite(transcript.durationMs) ||
    transcript.durationMs < 0 ||
    transcript.durationMs > timeLimit
  ) {
    throw fail("the run took too long.");
  }

  if (
    transcript.coins !== undefined &&
    !Array.isArray(transcript.coins)
  ) {
    throw fail("the coin list is invalid.");
  }

  if (transcript.hits !== undefined && !Array.isArray(transcript.hits)) {
    throw fail("the hit list is invalid.");
  }

  const respawnTimes = (
    Array.isArray(transcript.respawns) ? transcript.respawns : []
  ).filter((value) => Number.isFinite(value));
  let previous = transcript.samples[0]!;

  for (const [index, sample] of transcript.samples.entries()) {
    if (
      !Number.isFinite(sample.t) ||
      !Number.isFinite(sample.x) ||
      !Number.isFinite(sample.y) ||
      !Number.isFinite(sample.vy)
    ) {
      throw fail("the run has an invalid movement entry.");
    }

    if (sample.t < 0 || sample.t > transcript.durationMs + 1_500) {
      throw fail("the run timeline is broken.");
    }

    if (sample.x < -0.5 || sample.x > columns + 0.5 || sample.y < -1 || sample.y > rows + 1.5) {
      throw fail("the hero left the level.");
    }

    if (index > 0) {
      const dt = (sample.t - previous.t) / 1_000;
      const dx = Math.abs(sample.x - previous.x);
      const dy = Math.abs(sample.y - previous.y);
      const respawned = respawnTimes.some(
        (time) => Math.abs(time - sample.t) <= 120
      );

      if (dt <= 0) {
        throw fail("the run timeline is not in order.");
      }

      if (dt > 1) {
        throw fail("the run skipped too much time.");
      }

      if (!respawned && dx > MAX_HORIZONTAL_TILES_PER_SECOND * dt + 1) {
        throw fail("the hero moved faster than the game allows.");
      }

      if (!respawned && dy > MAX_VERTICAL_TILES_PER_SECOND * dt + 1.2) {
        throw fail("the hero fell faster than the game allows.");
      }

      if (sample.grounded && !isStandingOnSolid(grid, sample.x, sample.y)) {
        throw fail("the hero was standing in mid-air.");
      }
    } else if (
      sample.grounded &&
      !isStandingOnSolid(grid, sample.x, sample.y)
    ) {
      throw fail("the hero was standing in mid-air.");
    }

    previous = sample;
  }

  return { grid, rows, columns, timeLimit };
};

export const validatePlatformerRun = (
  config: PlatformerConfig,
  transcript: PlatformerTranscript
): SimulationResult => {
  const { grid, rows, columns, timeLimit } = requireTranscript(
    transcript,
    config
  );

  const scan = scanMap(grid);
  const coinIds = new Map(scan.coins.map((coin) => [coin.id, coin]));
  const checkpoint =
    config.map.checkpoint ??
    scan.checkpoint ??
    null;
  const exit = config.map.exit ?? scan.exit ?? null;

  if (!exit) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "This platformer level has no exit."
    );
  }

  const collected = new Set<string>();
  const log: SimulationLogEntry[] = [];

  for (const coin of transcript.coins ?? []) {
    if (typeof coin.id !== "string" || collected.has(coin.id)) {
      throw fail("a coin was collected twice.");
    }

    if (!Number.isFinite(coin.t)) {
      throw fail("a coin has an invalid collection time.");
    }

    const target = coinIds.get(coin.id);
    if (!target) throw fail("the run collected a coin that is not in the level.");

    const near = nearestSample(transcript, coin.t);
    if (near.delta > 400 || distance(near.sample, target) > 2) {
      throw fail("a coin was collected from too far away.");
    }

    collected.add(coin.id);
    log.push({
      action: "collectCoin",
      status: "collected",
      message: `Coin collected at (${target.x}, ${target.y}).`,
    });
  }

  if (collected.size < config.objectives.coins) {
    throw fail(
      `collect ${config.objectives.coins} coin${
        config.objectives.coins === 1 ? "" : "s"
      } before finishing.`
    );
  }

  const enemies: EnemyDef[] = (
    config.map.platformerEnemies ?? []
  ).map((enemy, index) => ({
    id: enemy.id ?? `${enemy.type}-${index + 1}`,
    x: enemy.x,
    y: enemy.y,
    hp: enemy.hp ?? ENEMY_HP[enemy.type] ?? 2,
  }));

  const enemyById = new Map(enemies.map((enemy) => [enemy.id, enemy]));
  const hitsByEnemy = new Map<string, PlatformerHit[]>();
  const damageByEnemy = new Map<string, number>();

  for (const hit of transcript.hits ?? []) {
    if (typeof hit.enemyId !== "string") {
      throw fail("a hit has an invalid enemy.");
    }

    const enemy = enemyById.get(hit.enemyId);
    if (!enemy) throw fail("a hit targets an enemy that is not in the level.");

    if (
      !Number.isFinite(hit.t) ||
      !Number.isFinite(hit.x) ||
      !Number.isFinite(hit.y) ||
      hit.x < 0 ||
      hit.x > columns + 1 ||
      hit.y < 0 ||
      hit.y > rows + 1
    ) {
      throw fail("a hit has an invalid position.");
    }

    if (Math.hypot(hit.x - enemy.x, hit.y - enemy.y) > 12) {
      throw fail("an enemy was hit outside its patrol area.");
    }

    const near = nearestSample(transcript, hit.t);
    if (near.delta > 350 || distance(near.sample, hit) > 3) {
      throw fail("an enemy was hit from too far away.");
    }

    const hits = hitsByEnemy.get(hit.enemyId) ?? [];
    const last = hits[hits.length - 1];

    if (last && hit.t - last.t < HIT_COOLDOWN_MS) {
      throw fail("attacks were faster than the sword allows.");
    }

    const damage =
      hit.damage === 2 ? 2 : 1;

    hits.push(hit);
    hitsByEnemy.set(hit.enemyId, hits);
    damageByEnemy.set(
      hit.enemyId,
      (damageByEnemy.get(hit.enemyId) ?? 0) + damage
    );
  }

  let enemiesDefeated = 0;

  for (const enemy of enemies) {
    const hits = hitsByEnemy.get(enemy.id) ?? [];
    if ((damageByEnemy.get(enemy.id) ?? 0) >= enemy.hp) {
      enemiesDefeated += 1;
      log.push({
        action: "attack",
        status: "collected",
        message: `${enemy.id} was defeated.`,
      });
    }
  }

  if (enemiesDefeated < (config.objectives.enemies ?? 0)) {
    throw fail(
      `defeat ${config.objectives.enemies} enem${
        config.objectives.enemies === 1 ? "y" : "ies"
      } before finishing.`
    );
  }

  let checkpointAt: number | null = null;

  if (checkpoint) {
    const reached = transcript.samples.find(
      (sample) => distance(sample, checkpoint) <= 2.2
    );

    if (!reached) throw fail("reach the checkpoint before finishing.");
    checkpointAt = reached.t;
    log.push({
      action: "wait",
      status: "opened",
      message: "Checkpoint activated.",
    });
  }

  const exitAt =
    transcript.exitAt ??
    transcript.samples.find((sample) => distance(sample, exit) <= 2.2)?.t ??
    null;

  if (
    exitAt == null ||
    !Number.isFinite(exitAt) ||
    exitAt < 0 ||
    exitAt > transcript.durationMs + 1_500
  ) {
    throw fail("reach the level exit to finish.");
  }

  const exitSample = nearestSample(transcript, exitAt);
  if (exitSample.delta > 500 || distance(exitSample.sample, exit) > 2.5) {
    throw fail("the exit was not reached.");
  }

  if (
    (transcript.coins ?? []).some((coin) => coin.t > exitAt! + 500) ||
    (transcript.hits ?? []).some((hit) => hit.t > exitAt! + 500) ||
    (checkpointAt != null && checkpointAt > exitAt + 500)
  ) {
    throw fail("the run kept playing after the exit.");
  }

  const healthMax = config.map.health ?? 6;
  const livesMax = config.map.lives ?? 2;
  const damageTaken = Math.min(
    healthMax,
    Math.max(
      0,
      Math.round(
        Number.isFinite(transcript.damageTaken)
          ? Number(transcript.damageTaken)
          : 0
      )
    )
  );
  const deathCount = Math.min(
    livesMax,
    Math.max(
      0,
      Math.round(
        Number.isFinite(transcript.deathCount)
          ? Number(transcript.deathCount)
          : 0
      )
    )
  );
  const playerHealth = Math.max(0, healthMax - damageTaken);
  const livesLeft = Math.max(0, livesMax - deathCount);

  if (livesLeft <= 0) {
    throw fail("the hero has no lives left.");
  }

  const timeBonus = Math.max(
    0,
    Math.round((timeLimit - transcript.durationMs) / 1_000) * 2
  );

  const score =
    collected.size * config.coinPoints +
    enemiesDefeated * 35 +
    config.clearBonus +
    playerHealth * 4 +
    timeBonus;

  log.push({
    action: "wait",
    status: "complete",
    message: "The Lost Kingdom level is complete!",
  });

  return {
    kind: "platformer",
    completed: true,
    coinsCollected: collected.size,
    totalCoins: scan.coins.length,
    hasKey: false,
    gateOpen: checkpointAt != null,
    chestOpened: false,
    exitReached: true,
    steps: collected.size + hitsByEnemy.size + 1,
    score,
    message: "Level complete! The Lost Kingdom is a little safer.",
    log,
    finalPosition: { x: Math.round(exit.x), y: Math.round(exit.y) },
    executedActions: [],
    switchesActivated: 0,
    platesPressed: 0,
    rescued: 0,
    guardiansBanished: 0,
    npcsTalked: 0,
    securityOff: false,
    caught: false,
    enemiesDefeated,
    playerHealth,
    livesLeft,
    damageTaken,
  };
};
