import type {
  GameAction,
  GameObjectives,
  GameProgram,
  GameSensorName,
  GameNumberSensorName,
  SimulationLogEntry,
  SimulationResult,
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

const SWITCH_TILES = new Set(["1", "2", "3", "4"]);
const WALKABLE = new Set([
  ".",
  ":",
  "C",
  "K",
  "H",
  "P",
  "N",
  "n",
  "X",
  "E",
  "o",
]);

export type WizardSimulationConfig = {
  map: GameMapConfig;
  objectives: GameObjectives;
  coinPoints: number;
  clearBonus: number;
};

export const simulateWizardLevel = (
  config: WizardSimulationConfig,
  program: GameProgram
): SimulationResult => {
  const { grid, start } = parseGrid(config.map);
  const cells = cloneGrid(grid);
  const totalCoins = countTiles(cells, "C");
  const log: SimulationLogEntry[] = [];
  const executedActions: GameAction[] = [];

  const position: Coord = { ...start };
  const usedSwitches = new Set<string>();

  let hasKey = false;
  let gateOpen = false;
  let chestOpened = false;
  let switchOn = false;
  let switchesActivated = 0;
  let guardiansBanished = 0;
  let npcsTalked = 0;
  let coinsCollected = 0;
  let exitReached = false;
  let completed = false;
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
    if (cell === "D") return switchOn;
    if (cell === "!") return false;
    if (SWITCH_TILES.has(cell)) return true;
    return WALKABLE.has(cell);
  };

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
      (!objectives.key || hasKey) &&
      (!objectives.gate || gateOpen) &&
      (!objectives.chest || chestOpened) &&
      switchesActivated >= (objectives.switches ?? 0) &&
      guardiansBanished >= (objectives.guardians ?? 0) &&
      npcsTalked >= (objectives.npcs ?? 0)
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

      if (!isInside(nextX, nextY)) {
        pushLog(action.name, "blocked", "A castle wall blocks the way.");
        return;
      }

      const nextCell = getCell(nextX, nextY);

      if (nextCell === "!") {
        pushLog(
          action.name,
          "blocked",
          "A guardian blocks the path. Banish it first."
        );
        return;
      }

      if (nextCell === "X" || nextCell === "E") {
        if (!requiredQuestMet()) {
          pushLog(
            action.name,
            "blocked",
            "The portal is sealed until every task is complete."
          );
          return;
        }

        position.x = nextX;
        position.y = nextY;
        exitReached = true;
        completed = true;
        pushLog(
          action.name,
          "complete",
          "Wiz stepped through the portal. The castle is saved!"
        );
        return;
      }

      if (!isWalkable(nextCell)) {
        if (nextCell === "G") {
          pushLog(action.name, "blocked", "The magic gate is locked. Find the key.");
        } else if (nextCell === "D") {
          pushLog(action.name, "blocked", "The magic door is sealed. Use a rune switch.");
        } else {
          pushLog(action.name, "blocked", "A wall or dark magic blocks the way.");
        }
        return;
      }

      position.x = nextX;
      position.y = nextY;
      pushLog(action.name, "ok", "Wiz steps forward.");
      return;
    }

    if (action.name === "collectCoin") {
      const coin = findNearby((cell) => cell === "C");

      if (!coin) {
        pushLog(action.name, "ignored", "No treasure nearby. Stand on or beside it.");
        return;
      }

      setCell(coin.x, coin.y, ".");
      coinsCollected += 1;
      pushLog(
        action.name,
        "collected",
        `Treasure collected! (${coinsCollected}/${totalCoins})`
      );
      return;
    }

    if (action.name === "collectKey") {
      const key = findNearby((cell) => cell === "K");

      if (!key) {
        pushLog(action.name, "ignored", "No magic key nearby.");
        return;
      }

      setCell(key.x, key.y, ".");
      hasKey = true;
      pushLog(action.name, "collected", "Magic key collected!");
      return;
    }

    if (action.name === "openGate") {
      const gate = findNearby((cell) => cell === "G");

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
      pushLog(action.name, "opened", "The magic gate swings open!");
      return;
    }

    if (action.name === "openChest") {
      const chest = findNearby((cell) => cell === "H");

      if (!chest || chestOpened) {
        pushLog(action.name, "ignored", "There is no closed chest nearby.");
        return;
      }

      if (!gateOpen) {
        pushLog(
          action.name,
          "blocked",
          "The chest is sealed until the magic gate is open."
        );
        return;
      }

      chestOpened = true;
      setCell(chest.x, chest.y, "O");
      pushLog(action.name, "opened", "The treasure chest creaks open!");
      return;
    }

    if (action.name === "activateSwitch") {
      const switchTile = findNearby((cell) => SWITCH_TILES.has(cell));

      if (!switchTile) {
        pushLog(action.name, "ignored", "No rune switch nearby.");
        return;
      }

      const key = `${switchTile.x},${switchTile.y}`;

      if (usedSwitches.has(key)) {
        pushLog(action.name, "ignored", "That rune switch is already glowing.");
        return;
      }

      usedSwitches.add(key);
      switchesActivated += 1;
      switchOn = true;
      setCell(switchTile.x, switchTile.y, "o");
      pushLog(action.name, "opened", "The rune switch glows. Magic doors unlock!");
      return;
    }

    if (action.name === "banishGuardian") {
      const guardian = findNearby((cell) => cell === "!");

      if (!guardian) {
        pushLog(action.name, "ignored", "No guardian nearby to banish.");
        return;
      }

      setCell(guardian.x, guardian.y, ".");
      guardiansBanished += 1;
      pushLog(action.name, "collected", "The guardian vanishes in a puff of smoke!");
      return;
    }

    if (action.name === "talkToNpc") {
      const npc = findNearby((cell) => cell === "N");

      if (!npc) {
        pushLog(action.name, "ignored", "No castle friend nearby.");
        return;
      }

      setCell(npc.x, npc.y, "n");
      npcsTalked += 1;
      pushLog(action.name, "collected", "The castle friend shares a secret!");
      return;
    }

    if (action.name === "wait") {
      pushLog(action.name, "ok", "Wiz waits and listens.");
      return;
    }

    pushLog(action.name, "ignored", "That spell is not used in this room.");
  };

  const readSensor = (name: GameSensorName | GameNumberSensorName) => {
    const forward = MOVEMENT.moveForward!;
    const aheadX = position.x + forward.x;
    const aheadY = position.y + forward.y;
    const aheadCell = getCell(aheadX, aheadY);
    const aheadInside = isInside(aheadX, aheadY);

    switch (name) {
      case "isPathClear":
        return (
          aheadInside &&
          isWalkable(aheadCell) &&
          (aheadCell !== "X" && aheadCell !== "E" ? true : requiredQuestMet())
        );
      case "isWallAhead":
        return !aheadInside || aheadCell === "#";
      case "isSwitchNearby":
        return Boolean(
          findNearby((cell) => SWITCH_TILES.has(cell) || cell === "o")
        );
      case "isGuardianNearby":
        return Boolean(findNearby((cell) => cell === "!"));
      case "isNpcNearby":
        return Boolean(findNearby((cell) => cell === "N" || cell === "n"));
      case "isGateNearby":
        return Boolean(findNearby((cell) => cell === "G" || cell === ":"));
      case "isDoorAhead":
        return aheadCell === "D" && !switchOn;
      case "hasKey":
        return hasKey;
      case "coinsNearby":
        return NEIGHBOUR_OFFSETS.reduce((count, offset) => {
          const x = position.x + offset.x;
          const y = position.y + offset.y;
          return count + (isInside(x, y) && getCell(x, y) === "C" ? 1 : 0);
        }, 0);
      case "isLaserAhead":
      case "isSentryAhead":
      case "onPressurePlate":
      case "canRescue":
        return false;
      case "coresNearby":
      case "rescuedNearby":
        return 0;
      default:
        return false;
    }
  };

  runProgram(program, {
    sensor: readSensor,
    execute,
    halted: () => completed,
    stepLimit: getRunStepLimit(program.commandCount),
  });

  const score =
    coinsCollected * config.coinPoints +
    guardiansBanished * 20 +
    switchesActivated * 15 +
    npcsTalked * 10 +
    (completed ? config.clearBonus : 0) +
    Math.max(0, 60 - processed);

  return {
    kind: "wizard",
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
      ? "Spell complete! Wiz saved the enchanted castle."
      : "Wiz needs a better spell. Check the objectives and try again.",
    log,
    finalPosition: { x: position.x, y: position.y },
    executedActions,
    switchesActivated,
    platesPressed: 0,
    rescued: 0,
    guardiansBanished,
    npcsTalked,
    enemiesDefeated: 0,
    playerHealth: 0,
    livesLeft: 0,
    damageTaken: 0,
    securityOff: switchOn,
    caught: false,
  };
};
