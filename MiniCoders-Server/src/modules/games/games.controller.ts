import type { Request, Response } from "express";
import httpStatus from "http-status";

import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import type { PlatformerTranscript, PlayLevelBody } from "./games.interface";
import { gamesService } from "./games.service";

const getAllGames = catchAsync(async (req: Request, res: Response) => {
  const result = await gamesService.getGamesFromDB(req.user?.userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Games fetched successfully",
    data: result,
  });
});

const getGameBySlug = catchAsync(async (req: Request, res: Response) => {
  const result = await gamesService.getGameBySlugFromDB(
    req.params.slug as string,
    req.user?.userId
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Game fetched successfully",
    data: result,
  });
});

const getGameLevel = catchAsync(async (req: Request, res: Response) => {
  const result = await gamesService.getGameLevelFromDB(
    req.params.slug as string,
    req.params.levelId as string,
    req.user?.userId
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Level fetched successfully",
    data: result,
  });
});

const revealLevelHints = catchAsync(async (req: Request, res: Response) => {
  const result = await gamesService.revealLevelHintsFromDB(
    req.params.slug as string,
    req.params.levelId as string,
    req.user?.userId
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Hints revealed",
    data: result,
  });
});

const compileLevel = catchAsync(async (req: Request, res: Response) => {
  const { code } = req.body as PlayLevelBody;

  const result = await gamesService.compileLevelCode(
    req.params.slug as string,
    req.params.levelId as string,
    code,
    req.user?.userId
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Code checked successfully",
    data: result,
  });
});

const playLevel = catchAsync(async (req: Request, res: Response) => {
  const { code, transcript } = req.body as PlayLevelBody;

  const result = await gamesService.playLevelInDB(
    req.params.slug as string,
    req.params.levelId as string,
    code,
    req.user?.userId,
    transcript as PlatformerTranscript | undefined
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: result.result.completed
      ? "Level completed successfully"
      : "Code executed successfully",
    data: result,
  });
});

export const gamesController = {
  getAllGames,
  getGameBySlug,
  getGameLevel,
  revealLevelHints,
  compileLevel,
  playLevel,
};
