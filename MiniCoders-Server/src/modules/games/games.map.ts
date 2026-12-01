import httpStatus from "http-status";

import { AppError } from "../../utils/AppError";
import type { GameActionName, GameMapConfig } from "./games.interface";

export type Coord = { x: number; y: number };

export const NEIGHBOUR_OFFSETS: Coord[] = [
  { x: 0, y: 0 },
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

export const MOVEMENT: Partial<Record<GameActionName, Coord>> = {
  moveForward: { x: 0, y: -1 },
  moveBackward: { x: 0, y: 1 },
  moveLeft: { x: -1, y: 0 },
  moveRight: { x: 1, y: 0 },
};

export const cloneGrid = (grid: string[]) => grid.map((row) => row.split(""));

export const countTiles = (cells: string[][], tile: string) =>
  cells.reduce(
    (total, row) => total + row.filter((cell) => cell === tile).length,
    0
  );

/** Normalises a level map and locates the start tile (replaced with floor). */
export const parseGrid = (map: GameMapConfig): { grid: string[]; start: Coord } => {
  if (!map || !Array.isArray(map.grid) || map.grid.length === 0) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "This level map is invalid."
    );
  }

  let start: Coord | null = null;
  const grid: string[] = [];

  for (let y = 0; y < map.grid.length; y += 1) {
    const row = map.grid[y];

    if (typeof row !== "string" || row.length === 0) {
      throw new AppError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "This level map is invalid."
      );
    }

    grid.push(row);

    for (let x = 0; x < row.length; x += 1) {
      if (row[x] === "S" && !start) {
        start = { x, y };
      }
    }
  }

  if (!start) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "This level map has no starting tile."
    );
  }

  grid[start.y] =
    `${grid[start.y]!.slice(0, start.x)}.${grid[start.y]!.slice(start.x + 1)}`;

  return { grid, start };
};

export const parseWaypoint = (waypoint: string): Coord => {
  const [rawX, rawY] = waypoint.split(",");
  const x = Number.parseInt(rawX ?? "", 10);
  const y = Number.parseInt(rawY ?? "", 10);

  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "This level has an invalid patrol path."
    );
  }

  return { x, y };
};
