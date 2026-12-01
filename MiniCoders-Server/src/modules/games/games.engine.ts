import type {
  GameAction,
  GameObjectives,
  GameNumberSensorName,
  GameProgram,
  GameSensorName,
  SimulationLogEntry,
  SimulationResult,
} from "./games.interface";
import type { GameMapConfig } from "./games.interface";
import { cloneGrid, countTiles, MOVEMENT, NEIGHBOUR_OFFSETS, parseGrid } from "./games.map";
import type { Coord } from "./games.map";
import { getRunStepLimit, runProgram } from "./games.runtime";

export type SimulationConfig = {
  map: GameMapConfig;
  objectives: GameObjectives;
  coinPoints: number;
  clearBonus: number;
};

export const simulateTreasureLevel = (
  config: SimulationConfig,
  program: GameProgram
): SimulationResult => {
  const { grid, start } = parseGrid(config.map);
  const cells = cloneGrid(grid);
  const totalCoins = countTiles(cells, "C");
  const log: SimulationLogEntry[] = [];
  const executedActions: GameAction[] = [];

  const position: Coord = { ...start };
  let hasKey = false;
  let gateOpen = false;
  let chestOpened = false;
  let exitReached = false;
  let completed = false;
  let coinsCollected = 0;
  let processed = 0;

  const getCell = (x: number, y: number) => cells[y]?.[x] ?? "#";
  const setCell = (x: number, y: number, value: string) => {
    const row = cells[y];
    if (row) row[x] = value;
  };

  const isInside = (x: number, y: number) =>
    y >= 0 && y < cells.length && x >= 0 && x < (cells[y]?.length ?? 0);

  const isWalkable = (cell: string) => {
    if (cell === "G") return gateOpen;
    return cell === "." || cell === ":" || cell === "C" || cell === "K" || cell === "E";
  };

  const findNearby = (tile: string): Coord | null => {
    for (const offset of NEIGHBOUR_OFFSETS) {
      const x = position.x + offset.x;
      const y = position.y + offset.y;

      if (isInside(x, y) && getCell(x, y) === tile) {
        return { x, y };
      }
    }

    return null;
  };

  const requiredQuestMet = () => {
    const objectives = config.objectives;

    return (
      coinsCollected >= objectives.coins &&
      (!objectives.key || hasKey) &&
      (!objectives.gate || gateOpen) &&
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

  const execute = (action: GameAction) => {
    executedActions.push(action);
    processed += 1;

    const movement = MOVEMENT[action.name];

    if (movement) {
      const nextX = position.x + movement.x;
      const nextY = position.y + movement.y;
      const nextCell = getCell(nextX, nextY);

      if (!isInside(nextX, nextY) || !isWalkable(nextCell)) {
        pushLog(action.name, "blocked", "A tree, rock, water, or gate blocks the way.");
        return;
      }

      if (nextCell === "E") {
        if (!requiredQuestMet()) {
          pushLog(action.name, "blocked", "The exit is sealed until the quest is complete.");
          return;
        }

        position.x = nextX;
        position.y = nextY;
        exitReached = true;
        completed = true;
        pushLog(action.name, "complete", "Mira stepped into the glowing exit!");
        return;
      }

      position.x = nextX;
      position.y = nextY;
      pushLog(action.name, "ok", "Mira moved one tile.");
      return;
    }

    if (action.name === "collectCoin") {
      const coin = findNearby("C");

      if (!coin) {
        pushLog(action.name, "ignored", "No coin nearby. Stand on or beside one first.");
        return;
      }

      setCell(coin.x, coin.y, ".");
      coinsCollected += 1;
      pushLog(action.name, "collected", `Coin collected! (${coinsCollected}/${totalCoins})`);
      return;
    }

    if (action.name === "collectKey") {
      const key = findNearby("K");

      if (!key) {
        pushLog(action.name, "ignored", "No key nearby. Find the golden key first.");
        return;
      }

      setCell(key.x, key.y, ".");
      hasKey = true;
      pushLog(action.name, "collected", "Golden key collected!");
      return;
    }

    if (action.name === "openGate") {
      const gate = findNearby("G");

      if (!gate || gateOpen) {
        pushLog(action.name, "ignored", "There is no locked gate nearby.");
        return;
      }

      if (!hasKey) {
        pushLog(action.name, "blocked", "The gate is locked. Collect the key first.");
        return;
      }

      gateOpen = true;
      setCell(gate.x, gate.y, ":");
      pushLog(action.name, "opened", "The gate swings open!");
      return;
    }

    if (action.name === "openChest") {
      const chest = findNearby("H");

      if (!chest || chestOpened) {
        pushLog(action.name, "ignored", "There is no closed chest nearby.");
        return;
      }

      if (!gateOpen) {
        pushLog(action.name, "blocked", "The chest is sealed until the gate is open.");
        return;
      }

      chestOpened = true;
      pushLog(action.name, "opened", "The treasure chest creaks open!");
      return;
    }

    pushLog(action.name, "ignored", "RX-7 does not know that command here.");
  };

  runProgram(program, {
    sensor: (_name: GameSensorName | GameNumberSensorName) => false,
    execute,
    halted: () => completed,
    stepLimit: getRunStepLimit(program.commandCount),
  });

  const score =
    coinsCollected * config.coinPoints +
    (completed ? config.clearBonus : 0) +
    Math.max(0, 50 - processed);

  return {
    kind: "treasure",
    completed,
    coinsCollected,
    totalCoins,
    hasKey,
    gateOpen,
    chestOpened,
    exitReached,
    steps: processed,
    score,
    message: completed
      ? "Quest complete! Mira found the lost treasure."
      : "Mira needs a better plan. Check the objectives and try again.",
    log,
    finalPosition: { x: position.x, y: position.y },
    executedActions,
    switchesActivated: 0,
    platesPressed: 0,
    rescued: 0,
    guardiansBanished: 0,
    npcsTalked: 0,
    enemiesDefeated: 0,
    playerHealth: 0,
    livesLeft: 0,
    damageTaken: 0,
    securityOff: false,
    caught: false,
  };
};
