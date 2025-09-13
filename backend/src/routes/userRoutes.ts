import { Router } from "express";
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  signIn,
} from "../controllers/userController";
import {
  createUserSchema,
  updateUserSchema,
  signInSchema,
  paginationSchema,
  userIdParamSchema,
} from "../schemas/validation";
import {
  validateBody,
  validateQuery,
  validateParams,
} from "../middleware/validation";
import { authenticateToken } from "../middleware/auth";

const router = Router();

// Public routes
router.post("/signup", validateBody(createUserSchema), createUser);
router.post("/signin", validateBody(signInSchema), signIn);

// Protected routes
router.get(
  "/",
  authenticateToken,
  validateQuery(paginationSchema),
  getAllUsers
);
router.get(
  "/:id",
  authenticateToken,
  validateParams(userIdParamSchema),
  getUserById
);
router.put(
  "/:id",
  authenticateToken,
  validateParams(userIdParamSchema),
  validateBody(updateUserSchema),
  updateUser
);
router.delete(
  "/:id",
  authenticateToken,
  validateParams(userIdParamSchema),
  deleteUser
);

export default router;
