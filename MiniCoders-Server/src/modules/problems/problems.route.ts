import express from "express";

import { optionalAuth } from "../../middleware/optionalAuth";
import { rateLimit } from "../../middleware/rateLimit";
import { problemsController } from "./problems.controller";

const router = express.Router();

router.get("/", optionalAuth, problemsController.getAllProblems);
router.post(
  "/:slug/hints",
  optionalAuth,
  rateLimit({ bucket: "problem-hints", windowMs: 60_000, max: 30 }),
  problemsController.revealProblemHints
);
router.get("/:slug", optionalAuth, problemsController.getProblemBySlug);

export const problemsRoutes = router;
