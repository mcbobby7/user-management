import { Router } from "express";
import {
  createUserSession,
  terminateUserSession,
  terminateCurrentSession,
  terminateAllSessions,
  getCurrentUser,
} from "../controllers/sessionController";
import { createSessionSchema, sessionIdParamSchema } from "../schemas/validation";
import { validateBody, validateParams } from "../middleware/validation";
import { authenticateToken } from "../middleware/auth";

const router = Router();

// Protected routes
router.get("/me", authenticateToken, getCurrentUser);
router.post(
  "/",
  authenticateToken,
  validateBody(createSessionSchema),
  createUserSession
);
router.delete("/current", authenticateToken, terminateCurrentSession);
router.delete("/all", authenticateToken, terminateAllSessions);
router.delete(
  "/:sessionId",
  authenticateToken,
  validateParams(sessionIdParamSchema),
  terminateUserSession
);

export default router;
