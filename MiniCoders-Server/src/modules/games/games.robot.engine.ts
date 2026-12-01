import httpStatus from "http-status";

import { AppError } from "../../utils/AppError";
import type {
  GameAction,
  GameMapConfig,
  GameObjectives,
  GameProgram,
  GameSensorName,
  GameNumberSensorName,
  SimulationLogEntry,
  SimulationResult,
} from "./games.interface";
import {
  cloneGrid,
  countTiles,
  MOVEMENT,
  NEIGHBOUR_OFFSETS,
  parseGrid,
  parseWaypoint,
} from "./games.map";
import type { Coord } from "./games.map";
import { getRunStepLimit, runProgram } from "./games.runtime";

const SWITCH_TILES = new Set(["1", "2", "3", "4"]);
const FLOOR_TILES = new Set([".", ":", "C", "P", "R", "r", "X", "S"]);

export type RobotSimulationConfig = {
  map: GameMapConfig;
  objectives: GameObjectives;
  coinPoints: number;
  clearBonus: number;
};

type PatrolState = {
  path: Coord[];
  index: number;
};

export const simulateRobotLevel = (
  config: RobotSimulationConfig,
  program: GameProgram
): SimulationResult => {
  const { grid, start } = parseGrid(config.map);
  const cells = cloneGrid(grid);
  const totalCores = countTiles(cells, "C");
  const log: SimulationLogEntry[] = [];
  const executedActions: GameAction[] = [];

  const patrols: PatrolState[] = (config.map.patrols ?? []).map((patrol) => {
    const path = (patrol.path ?? []).map(parseWaypoint);

    if (path.length === 0) {
      throw new AppError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "This level has an empty patrol path."
      );
    }

    return { path, index: 0 };
  });

  const position: Coord = { ...start };
  const usedSwitches = new Set<string>();
  const pressedPlates = new Set<string>();

  let securityOff = false;
  let platesPressed = 0;
  let switchesActivated = 0;
  let coresCollected = 0;
  let rescued = 0;
  let exitReached = false;
  let completed = false;
  let caught = false;
  let processed = 0;

  const getCell = (x: number, y: number) => cells[y]?.[x] ?? "#";
  const setCell = (x: number, y: number, value: string) => {
    const row = cells[y];
    if (row) row[x] = value;
  };

  const isInside = (x: number, y: number) =>
    y >= 0 && y < cells.length && x >= 0 && x < (cells[y]?.length ?? 0);

  const patrolAt = (x: number, y: number) =>
    patrols.some((patrol) => {
      const waypoint = patrol.path[patrol.index];
      return waypoint?.x === x && waypoint?.y === y;
    });

  const isBlockedTile = (cell: string) => {
    if (cell === "#" || cell === "W") return true;
    if (cell === "L") return !securityOff;
    if (cell === "D") return !securityOff;
    if (cell === "Q") return platesPressed === 0;
    if (SWITCH_TILES.has(cell) || cell === "o") return false;
    return !FLOOR_TILES.has(cell);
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
      coresCollected >= (objectives.cores ?? 0) &&
      switchesActivated >= (objectives.switches ?? 0) &&
      platesPressed >= (objectives.plates ?? 0) &&
      rescued >= (objectives.rescue ?? 0)
    );
  };

  const pushLog = (
    action: GameAction["name"],
    status: SimulationLogEntry["status"],
    message: string
  ) => {
    log.push({ action, status, message });
  };

  const pressPlate = (x: number, y: number) => {
    const key = `${x},${y}`;

    if (pressedPlates.has(key)) return false;

    pressedPlates.add(key);
    platesPressed += 1;
    return true;
  };

  const advancePatrols = () => {
    if (completed) return;

    for (const patrol of patrols) {
      patrol.index = (patrol.index + 1) % patrol.path.length;
      const waypoint = patrol.path[patrol.index];

      if (waypoint && waypoint.x === position.x && waypoint.y === position.y) {
        caught = true;

        const last = log[log.length - 1];
        if (last) {
          last.status = "blocked";
          last.message = "A sentry rolled into RX-7. Mission failed!";
        }

        return;
      }
    }
  };

  const moveRobot = (action: GameAction) => {
    const movement = MOVEMENT[action.name];

    if (!movement) return false;

    const nextX = position.x + movement.x;
    const nextY = position.y + movement.y;

    if (!isInside(nextX, nextY)) {
      pushLog(action.name, "blocked", "A factory wall blocks the way.");
      return true;
    }

    if (patrolAt(nextX, nextY)) {
      pushLog(action.name, "blocked", "A sentry is in the way. Wait or change route.");
      return true;
    }

    const nextCell = getCell(nextX, nextY);

    if (nextCell === "X") {
      if (!requiredQuestMet()) {
        pushLog(action.name, "blocked", "The exit is sealed until every task is done.");
        return true;
      }

      position.x = nextX;
      position.y = nextY;
      exitReached = true;
      completed = true;
      pushLog(action.name, "complete", "RX-7 rolled through the exit. Factory saved!");
      return true;
    }

    if (nextCell === "L" && !securityOff) {
      pushLog(action.name, "blocked", "An active laser barrier blocks the way.");
      return true;
    }

    if (nextCell === "D" && !securityOff) {
      pushLog(action.name, "blocked", "The security door is locked. Find a switch.");
      return true;
    }

    if (nextCell === "Q" && platesPressed === 0) {
      pushLog(action.name, "blocked", "A pressure door is closed. Step on a plate.");
      return true;
    }

    if (isBlockedTile(nextCell)) {
      pushLog(action.name, "blocked", "A wall or machine blocks the way.");
      return true;
    }

    position.x = nextX;
    position.y = nextY;

    if (nextCell === "P" && pressPlate(nextX, nextY)) {
      pushLog(
        action.name,
        "opened",
        "RX-7 pressed a pressure plate. A hidden door slides open!"
      );
      return true;
    }

    pushLog(action.name, "ok", "RX-7 rolled one tile.");
    return true;
  };

  const execute = (action: GameAction) => {
    executedActions.push(action);
    processed += 1;

    if (!moveRobot(action)) {
      if (action.name === "activateSwitch") {
        const switchTile = findNearby((cell) => SWITCH_TILES.has(cell));

        if (!switchTile) {
          pushLog(action.name, "ignored", "No switch nearby. Roll onto or beside one.");
        } else {
          const key = `${switchTile.x},${switchTile.y}`;

          if (usedSwitches.has(key)) {
            pushLog(action.name, "ignored", "That switch is already activated.");
          } else {
            usedSwitches.add(key);
            switchesActivated += 1;
            securityOff = true;
            setCell(switchTile.x, switchTile.y, "o");
            pushLog(
              action.name,
              "opened",
              "Switch activated! Lasers power down and security doors unlock."
            );
          }
        }
      } else if (action.name === "collectCore") {
        const core = findNearby((cell) => cell === "C");

        if (!core) {
          pushLog(action.name, "ignored", "No energy core nearby.");
        } else {
          setCell(core.x, core.y, ".");
          coresCollected += 1;
          pushLog(
            action.name,
            "collected",
            `Energy core collected! (${coresCollected}/${totalCores})`
          );
        }
      } else if (action.name === "rescueRobot") {
        const robot = findNearby((cell) => cell === "R");

        if (!robot) {
          pushLog(action.name, "ignored", "No trapped robot nearby.");
        } else {
          setCell(robot.x, robot.y, "r");
          rescued += 1;
          pushLog(action.name, "collected", "A trapped robot is free!");
        }
      } else if (action.name === "wait") {
        pushLog(action.name, "ok", "RX-7 waits and watches the sentry.");
      } else {
        pushLog(action.name, "ignored", "That command is not used in this factory.");
      }
    }

    advancePatrols();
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
          !patrolAt(aheadX, aheadY) &&
          !isBlockedTile(aheadCell) &&
          (aheadCell !== "X" || requiredQuestMet())
        );
      case "isWallAhead":
        return !aheadInside || aheadCell === "#";
      case "isLaserAhead":
        return aheadCell === "L" && !securityOff;
      case "isDoorAhead":
        return (aheadCell === "D" && !securityOff) || (aheadCell === "Q" && platesPressed === 0);
      case "isSwitchNearby":
        return Boolean(findNearby((cell) => SWITCH_TILES.has(cell) || cell === "o"));
      case "onPressurePlate":
        return getCell(position.x, position.y) === "P";
      case "canRescue":
        return Boolean(findNearby((cell) => cell === "R"));
      case "isSentryAhead":
        return patrolAt(aheadX, aheadY);
      case "hasKey":
        return false;
      case "coresNearby":
        return NEIGHBOUR_OFFSETS.reduce((count, offset) => {
          const x = position.x + offset.x;
          const y = position.y + offset.y;
          return count + (isInside(x, y) && getCell(x, y) === "C" ? 1 : 0);
        }, 0);
      case "rescuedNearby":
        return NEIGHBOUR_OFFSETS.reduce((count, offset) => {
          const x = position.x + offset.x;
          const y = position.y + offset.y;
          return count + (isInside(x, y) && getCell(x, y) === "R" ? 1 : 0);
        }, 0);
      default:
        throw new AppError(
          httpStatus.INTERNAL_SERVER_ERROR,
          "This level uses an unsupported check."
        );
    }
  };

  runProgram(program, {
    sensor: readSensor,
    execute,
    halted: () => completed || caught,
    stepLimit: getRunStepLimit(program.commandCount),
  });

  const score =
    coresCollected * config.coinPoints +
    rescued * 25 +
    switchesActivated * 15 +
    (completed ? config.clearBonus : 0) +
    Math.max(0, 60 - processed);

  return {
    kind: "robot",
    completed,
    coinsCollected: coresCollected,
    totalCoins: totalCores,
    hasKey: false,
    gateOpen: securityOff,
    chestOpened: false,
    exitReached,
    steps: processed,
    score,
    message: completed
      ? "Rescue complete! RX-7 saved the factory."
      : caught
        ? "A sentry caught RX-7. Change the route or use wait()."
        : "RX-7 needs a better plan. Check the objectives and try again.",
    log,
    finalPosition: { x: position.x, y: position.y },
    executedActions,
    switchesActivated,
    platesPressed,
    rescued,
    guardiansBanished: 0,
    npcsTalked: 0,
    enemiesDefeated: 0,
    playerHealth: 0,
    livesLeft: 0,
    damageTaken: 0,
    securityOff,
    caught,
  };
};
