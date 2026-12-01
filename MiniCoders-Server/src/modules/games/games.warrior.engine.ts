import httpStatus from "http-status";

import { AppError } from "../../utils/AppError";
import type {
  GameAction,
  GameEnemyConfig,
  GameEnemyType,
  GameObjectives,
  GameProgram,
  GameSensorName,
  GameNumberSensorName,
  SimulationLogEntry,
  SimulationResult,
  WarriorFrame,
} from "./games.interface";
import type { GameMapConfig } from "./games.interface";
import {
  cloneGrid,
  countTiles,
  MOVEMENT,
  NEIGHBOUR_OFFSETS,
  parseGrid,
} from "./games.map";
import type { Coord } from "./games.map";
import { getRunStepLimit, runProgram } from "./games.runtime";

const ENEMY_STATS: Record<GameEnemyType, { hp: number; damage: number }> = {
  drone: { hp: 2, damage: 1 },
  turret: { hp: 3, damage: 1 },
  boss: { hp: 10, damage: 2 },
};

const WALKABLE = new Set([".", ":", "C", "H", "X", "E"]);

type Facing = "up" | "down" | "left" | "right";

type EnemyState = {
  id: string;
  type: GameEnemyType;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  alive: boolean;
};

export type WarriorSimulationConfig = {
  map: GameMapConfig;
  objectives: GameObjectives;
  coinPoints: number;
  clearBonus: number;
};

export const simulateWarriorLevel = (
  config: WarriorSimulationConfig,
  program: GameProgram
): SimulationResult => {
  const { grid, start } = parseGrid(config.map);
  const cells = cloneGrid(grid);
  const totalCoins = countTiles(cells, "C");
  const log: SimulationLogEntry[] = [];
  const executedActions: GameAction[] = [];
  const frames: WarriorFrame[] = [];

  const enemies: EnemyState[] = (config.map.enemies ?? []).map(
    (enemy: GameEnemyConfig, index: number) => {
      const stats = ENEMY_STATS[enemy.type];

      if (!stats) {
        throw new AppError(
          httpStatus.INTERNAL_SERVER_ERROR,
          "This level has an unknown enemy type."
        );
      }

      return {
        id: enemy.id ?? `${enemy.type}-${index + 1}`,
        type: enemy.type,
        x: enemy.x,
        y: enemy.y,
        hp: enemy.hp ?? stats.hp,
        maxHp: enemy.hp ?? stats.hp,
        alive: true,
      };
    }
  );

  const maxHealth = config.map.health ?? 6;
  const position: Coord = { ...start };
  let facing: Facing = "up";
  let health = maxHealth;
  let lives = config.map.lives ?? 1;
  let weaponDamage = config.map.weaponDamage ?? 2;
  let damageTaken = 0;
  let coinsCollected = 0;
  let enemiesDefeated = 0;
  let chestOpened = false;
  let exitReached = false;
  let completed = false;
  let defeated = false;
  let processed = 0;
  let ticks = 0;

  const getCell = (x: number, y: number) => cells[y]?.[x] ?? "#";
  const setCell = (x: number, y: number, value: string) => {
    const row = cells[y];
    if (row) row[x] = value;
  };

  const isInside = (x: number, y: number) =>
    y >= 0 && y < cells.length && x >= 0 && x < (cells[y]?.length ?? 0);

  const enemyAt = (x: number, y: number) =>
    enemies.find((enemy) => enemy.alive && enemy.x === x && enemy.y === y);

  const isWalkable = (cell: string) =>
    WALKABLE.has(cell) || cell === "S";

  const findNearby = (predicate: (cell: string) => boolean): Coord | null => {
    for (const offset of NEIGHBOUR_OFFSETS) {
      const x = position.x + offset.x;
      const y = position.y + offset.y;

      if (isInside(x, y) && predicate(getCell(x, y))) {
        return { x, y };
      }
    }

    return null;
  };

  const requiredQuestMet = () => {
    const objectives = config.objectives;

    return (
      coinsCollected >= objectives.coins &&
      enemiesDefeated >= (objectives.enemies ?? 0) &&
      (!objectives.chest || chestOpened)
    );
  };

  const pushLog = (
    action: GameAction["name"],
    status: SimulationLogEntry["status"],
    message: string
  ) => {
    log.push({ action, status, message });
  };

  let frameExtra: {
    shot?: WarriorFrame["shot"];
    enemyShots?: WarriorFrame["enemyShots"];
    playerHit?: boolean;
    collected?: { x: number; y: number }[];
    chestOpened?: { x: number; y: number };
  } = {};

  const snapshotEnemies = () =>
    enemies.map((enemy) => ({
      id: enemy.id,
      type: enemy.type,
      x: enemy.x,
      y: enemy.y,
      hp: enemy.hp,
      maxHp: enemy.maxHp,
      alive: enemy.alive,
    }));

  const pushFrame = () => {
    frames.push({
      position: { x: position.x, y: position.y },
      facing,
      health,
      lives,
      enemies: snapshotEnemies(),
      ...frameExtra,
      completed,
    });

    frameExtra = {};
  };

  const loseLife = () => {
    if (lives > 0) {
      lives -= 1;
      health = maxHealth;
      position.x = start.x;
      position.y = start.y;
      facing = "up";
      return false;
    }

    defeated = true;
    return true;
  };

  const hurtPlayer = (damage: number) => {
    damageTaken += damage;
    health -= damage;
    frameExtra.playerHit = true;

    if (health <= 0) {
      return loseLife();
    }

    return false;
  };

  const lineOfSight = (from: Coord, to: Coord) => {
    if (from.x !== to.x && from.y !== to.y) return false;

    const dx = Math.sign(to.x - from.x);
    const dy = Math.sign(to.y - from.y);
    let x = from.x + dx;
    let y = from.y + dy;

    while (x !== to.x || y !== to.y) {
      if (getCell(x, y) === "#") return false;
      x += dx;
      y += dy;
    }

    return true;
  };

  const moveEnemyToward = (enemy: EnemyState) => {
    const dx = position.x - enemy.x;
    const dy = position.y - enemy.y;
    const candidates: Coord[] = [];

    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx !== 0) candidates.push({ x: enemy.x + Math.sign(dx), y: enemy.y });
      if (dy !== 0) candidates.push({ x: enemy.x, y: enemy.y + Math.sign(dy) });
    } else {
      if (dy !== 0) candidates.push({ x: enemy.x, y: enemy.y + Math.sign(dy) });
      if (dx !== 0) candidates.push({ x: enemy.x + Math.sign(dx), y: enemy.y });
    }

    for (const next of candidates) {
      if (!isInside(next.x, next.y)) continue;
      if (next.x === position.x && next.y === position.y) continue;
      if (!isWalkable(getCell(next.x, next.y))) continue;
      if (enemyAt(next.x, next.y)) continue;

      enemy.x = next.x;
      enemy.y = next.y;
      return;
    }
  };

  const enemyPhase = () => {
    ticks += 1;
    const shots: NonNullable<WarriorFrame["enemyShots"]> = [];

    for (const enemy of enemies) {
      if (!enemy.alive || defeated) continue;

      const stats = ENEMY_STATS[enemy.type];
      const distance =
        Math.abs(enemy.x - position.x) + Math.abs(enemy.y - position.y);

      if (enemy.type === "drone") {
        if (distance === 1) {
          if (hurtPlayer(stats.damage)) return;
        } else {
          moveEnemyToward(enemy);
        }
        continue;
      }

      if (enemy.type === "turret") {
        if (
          ticks % 3 === 0 &&
          lineOfSight({ x: enemy.x, y: enemy.y }, position)
        ) {
          shots.push({
            fromX: enemy.x,
            fromY: enemy.y,
            toX: position.x,
            toY: position.y,
          });

          if (hurtPlayer(stats.damage)) {
            frameExtra.enemyShots = shots;
            return;
          }
        }
        continue;
      }

      if (enemy.type === "boss") {
        if (distance === 1) {
          if (hurtPlayer(stats.damage)) return;
        } else if (ticks % 2 === 0) {
          moveEnemyToward(enemy);
        }

        if (
          ticks % 3 === 0 &&
          lineOfSight({ x: enemy.x, y: enemy.y }, position)
        ) {
          shots.push({
            fromX: enemy.x,
            fromY: enemy.y,
            toX: position.x,
            toY: position.y,
          });

          if (hurtPlayer(stats.damage)) {
            frameExtra.enemyShots = shots;
            return;
          }
        }
      }
    }

    if (shots.length > 0) frameExtra.enemyShots = shots;
  };

  const shoot = (action: GameAction) => {
    const vector =
      facing === "up"
        ? { x: 0, y: -1 }
        : facing === "down"
          ? { x: 0, y: 1 }
          : facing === "left"
            ? { x: -1, y: 0 }
            : { x: 1, y: 0 };

    let x = position.x;
    let y = position.y;
    let hitEnemy: EnemyState | undefined;

    for (let range = 0; range < 12; range += 1) {
      x += vector.x;
      y += vector.y;

      if (!isInside(x, y) || getCell(x, y) === "#") break;

      const enemy = enemyAt(x, y);
      if (enemy) {
        hitEnemy = enemy;
        break;
      }
    }

    frameExtra.shot = {
      fromX: position.x,
      fromY: position.y,
      toX: x,
      toY: y,
      hit: Boolean(hitEnemy),
    };

    if (!hitEnemy) {
      pushLog(action.name, "ignored", "The blaster bolt hits the wall.");
      return;
    }

    hitEnemy.hp = Math.max(0, hitEnemy.hp - weaponDamage);

    if (hitEnemy.hp <= 0) {
      hitEnemy.alive = false;
      enemiesDefeated += 1;
      pushLog(
        action.name,
        "collected",
        `${hitEnemy.type} destroyed! (${enemiesDefeated} down)`
      );
      return;
    }

    pushLog(
      action.name,
      "ok",
      `${hitEnemy.type} hit! ${hitEnemy.hp}/${hitEnemy.maxHp} health left.`
    );
  };

  const execute = (action: GameAction) => {
    executedActions.push(action);
    processed += 1;
    frameExtra = {};

    const movement = MOVEMENT[action.name];

    if (movement || action.name === "moveUp" || action.name === "moveDown") {
      const vector =
        action.name === "moveUp"
          ? { x: 0, y: -1 }
          : action.name === "moveDown"
            ? { x: 0, y: 1 }
            : movement!;

      if (vector.x > 0) facing = "right";
      else if (vector.x < 0) facing = "left";
      else if (vector.y > 0) facing = "down";
      else facing = "up";

      const nextX = position.x + vector.x;
      const nextY = position.y + vector.y;

      if (!isInside(nextX, nextY)) {
        pushLog(action.name, "blocked", "The arena wall blocks the way.");
        enemyPhase();
        pushFrame();
        return;
      }

      const nextCell = getCell(nextX, nextY);

      if (nextCell === "X" || nextCell === "E") {
        if (!requiredQuestMet()) {
          pushLog(
            action.name,
            "blocked",
            "The mission gate is sealed until all targets are complete."
          );
          enemyPhase();
          pushFrame();
          return;
        }

        position.x = nextX;
        position.y = nextY;
        exitReached = true;
        completed = true;
        pushLog(action.name, "complete", "Nova reached the extraction point!");
        pushFrame();
        return;
      }

      if (!isWalkable(nextCell)) {
        pushLog(action.name, "blocked", "A wall or machine blocks the way.");
        enemyPhase();
        pushFrame();
        return;
      }

      if (enemyAt(nextX, nextY)) {
        pushLog(action.name, "blocked", "A robot blocks the way. Shoot it first.");
        enemyPhase();
        pushFrame();
        return;
      }

      position.x = nextX;
      position.y = nextY;
      pushLog(action.name, "ok", "Nova moved one tile.");
      enemyPhase();
      pushFrame();
      return;
    }

    if (action.name === "shoot") {
      shoot(action);
      enemyPhase();
      pushFrame();
      return;
    }

    if (action.name === "collectCoins" || action.name === "collectCoin") {
      const collected: { x: number; y: number }[] = [];

      for (const offset of NEIGHBOUR_OFFSETS) {
        const x = position.x + offset.x;
        const y = position.y + offset.y;

        if (isInside(x, y) && getCell(x, y) === "C") {
          setCell(x, y, ".");
          collected.push({ x, y });
          coinsCollected += 1;
        }

        if (action.name === "collectCoin" && collected.length >= 1) break;
      }

      frameExtra.collected = collected;

      if (collected.length === 0) {
        pushLog(action.name, "ignored", "No coins nearby.");
      } else {
        pushLog(
          action.name,
          "collected",
          `Coins collected! (${coinsCollected}/${totalCoins})`
        );
      }

      enemyPhase();
      pushFrame();
      return;
    }

    if (action.name === "openChest") {
      const chest = findNearby((cell) => cell === "H");

      if (!chest || chestOpened) {
        pushLog(action.name, "ignored", "There is no closed chest nearby.");
      } else if (enemiesDefeated < (config.objectives.enemies ?? 0)) {
        pushLog(action.name, "blocked", "Defeat all robots before opening the chest.");
      } else {
        chestOpened = true;
        setCell(chest.x, chest.y, "O");
        frameExtra.chestOpened = { x: chest.x, y: chest.y };
        pushLog(action.name, "opened", "The supply chest opens!");
      }

      enemyPhase();
      pushFrame();
      return;
    }

    if (action.name === "wait") {
      pushLog(action.name, "ok", "Nova waits and watches the robots.");
      enemyPhase();
      pushFrame();
      return;
    }

    pushLog(action.name, "ignored", "That command is not used in this mission.");
    enemyPhase();
    pushFrame();
  };

  const readSensor = (name: GameSensorName | GameNumberSensorName) => {
    const vector =
      facing === "up"
        ? { x: 0, y: -1 }
        : facing === "down"
          ? { x: 0, y: 1 }
          : facing === "left"
            ? { x: -1, y: 0 }
            : { x: 1, y: 0 };

    const aheadX = position.x + vector.x;
    const aheadY = position.y + vector.y;
    const aheadCell = getCell(aheadX, aheadY);

    const firstEnemyAhead = () => {
      let x = position.x;
      let y = position.y;

      for (let range = 0; range < 12; range += 1) {
        x += vector.x;
        y += vector.y;

        if (!isInside(x, y) || getCell(x, y) === "#") return null;

        const enemy = enemyAt(x, y);
        if (enemy) return enemy;
      }

      return null;
    };

    switch (name) {
      case "isWallAhead":
        return !isInside(aheadX, aheadY) || aheadCell === "#";
      case "isPathClear":
        return (
          isInside(aheadX, aheadY) &&
          isWalkable(aheadCell) &&
          !enemyAt(aheadX, aheadY) &&
          (aheadCell !== "X" && aheadCell !== "E" ? true : requiredQuestMet())
        );
      case "isEnemyAhead":
        return Boolean(firstEnemyAhead());
      case "enemyHealthAhead":
        return firstEnemyAhead()?.hp ?? 0;
      case "enemiesNearby":
        return enemies.filter(
          (enemy) =>
            enemy.alive &&
            Math.abs(enemy.x - position.x) + Math.abs(enemy.y - position.y) <= 1
        ).length;
      case "enemyCount":
        return enemies.filter((enemy) => enemy.alive).length;
      case "coinsNearby":
        return NEIGHBOUR_OFFSETS.reduce((count, offset) => {
          const x = position.x + offset.x;
          const y = position.y + offset.y;
          return count + (isInside(x, y) && getCell(x, y) === "C" ? 1 : 0);
        }, 0);
      case "playerHealth":
        return health;
      case "livesLeft":
        return lives;
      case "hasKey":
        return false;
      default:
        return false;
    }
  };

  pushFrame();

  runProgram(program, {
    sensor: readSensor,
    execute,
    halted: () => completed || defeated,
    stepLimit: getRunStepLimit(program.commandCount),
  });

  const score = Math.max(
    0,
    coinsCollected * config.coinPoints +
      enemiesDefeated * 30 +
      (completed ? config.clearBonus : 0) +
      health * 5 +
      Math.max(0, 80 - processed) -
      damageTaken * 3
  );

  return {
    kind: "warrior",
    completed,
    coinsCollected,
    totalCoins,
    hasKey: false,
    gateOpen: false,
    chestOpened,
    exitReached,
    steps: processed,
    score,
    message: completed
      ? "Mission complete! The robot invasion is stopped."
      : defeated
        ? "Nova is out of lives. Upgrade the plan and try again."
        : "Nova needs a stronger strategy. Check the objectives and try again.",
    log,
    finalPosition: { x: position.x, y: position.y },
    executedActions,
    switchesActivated: 0,
    platesPressed: 0,
    rescued: 0,
    guardiansBanished: 0,
    npcsTalked: 0,
    securityOff: false,
    caught: false,
    enemiesDefeated,
    playerHealth: health,
    livesLeft: lives,
    damageTaken,
    frames,
  };
};
