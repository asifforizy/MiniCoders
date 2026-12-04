import express from "express";

import { Role } from "../../../prisma/generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { rateLimit } from "../../middleware/rateLimit";
import { validateRequest } from "../../middleware/validateRequest";
import { astaController } from "./asta.controller";
import { astaValidation } from "./asta.validation";

const router = express.Router();

const allRoles = [Role.KIDS, Role.ADMIN, Role.SUPER_ADMIN];

router.post(
  "/chat",
  auth(...allRoles),
  rateLimit({ bucket: "asta-chat", windowMs: 60_000, max: 20 }),
  validateRequest(astaValidation.chatSchema),
  astaController.chat
);

router.post(
  "/conversations",
  auth(...allRoles),
  validateRequest(astaValidation.createConversationSchema),
  astaController.createConversation
);

router.get(
  "/conversations",
  auth(...allRoles),
  astaController.listConversations
);

router.get(
  "/conversations/:id",
  auth(...allRoles),
  astaController.getConversation
);

router.delete(
  "/conversations/:id",
  auth(...allRoles),
  astaController.deleteConversation
);

router.post(
  "/ingest",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  rateLimit({ bucket: "asta-ingest", windowMs: 3_600_000, max: 5 }),
  astaController.ingest
);

export const astaRoutes = router;
