import express from "express";

import { optionalAuth } from "../../middleware/optionalAuth";
import { rateLimit } from "../../middleware/rateLimit";
import { validateRequest } from "../../middleware/validateRequest";
import { gamesController } from "./games.controller";
import { GameValidation } from "./games.validation";

const router = express.Router();

router.get("/", optionalAuth, gamesController.getAllGames);
router.get("/:slug", optionalAuth, gamesController.getGameBySlug);
router.get("/:slug/levels/:levelId", optionalAuth, gamesController.getGameLevel);
router.post(
  "/:slug/levels/:levelId/hints",
  optionalAuth,
  rateLimit({ bucket: "game-hints", windowMs: 60_000, max: 30 }),
  gamesController.revealLevelHints
);
router.post(
  "/:slug/levels/:levelId/compile",
  optionalAuth,
  rateLimit({ bucket: "game-compile", windowMs: 60_000, max: 40 }),
  validateRequest(GameValidation.compileLevelSchema),
  gamesController.compileLevel
);
router.post(
  "/:slug/levels/:levelId/play",
  optionalAuth,
  rateLimit({ bucket: "game-play", windowMs: 60_000, max: 40 }),
  validateRequest(GameValidation.playLevelSchema),
  gamesController.playLevel
);

export const gamesRoutes = router;
