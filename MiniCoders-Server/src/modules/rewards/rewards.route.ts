import express from "express";

import { Role } from "../../../prisma/generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { rateLimit } from "../../middleware/rateLimit";
import { rewardsController } from "./rewards.controller";

const router = express.Router();

const allRoles = [Role.KIDS, Role.ADMIN, Role.SUPER_ADMIN];

router.get("/me", auth(...allRoles), rewardsController.getMyRewards);
router.get(
  "/transactions",
  auth(...allRoles),
  rewardsController.getMyTransactions
);
router.get("/shop", auth(...allRoles), rewardsController.getShop);
router.post(
  "/shop/:slug/purchase",
  auth(...allRoles),
  rateLimit({ bucket: "reward-purchase", windowMs: 60_000, max: 20 }),
  rewardsController.purchaseItem
);

export const rewardsRoutes = router;
