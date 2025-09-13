import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/database";
import {
  createSession,
  terminateSession,
  terminateAllUserSessions,
} from "../config/auth";
import { createError } from "../middleware/errorHandler";
import { UserStatus } from "@prisma/client";
import { CreateSessionInput } from "../schemas/validation";
import { AuthenticatedRequest } from "../middleware/auth";

export async function createUserSession(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { userId }: CreateSessionInput = req.body;

    // Check if user exists and is active
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw createError("User not found", 404);
    }

    if (user.status === UserStatus.INACTIVE) {
      throw createError("Cannot create session for inactive user", 400);
    }

    // Create session
    const token = await createSession(userId);

    res.status(201).json({
      success: true,
      data: { token },
    });
  } catch (error) {
    next(error);
  }
}

export async function terminateUserSession(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId } = req.params;

    // Check if session exists
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw createError("Session not found", 404);
    }

    if (session.terminatedAt) {
      throw createError("Session already terminated", 400);
    }

    await terminateSession(sessionId);

    res.json({
      success: true,
      message: "Session terminated successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function terminateCurrentSession(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId } = req.user!;

    await terminateSession(sessionId);

    res.json({
      success: true,
      message: "Session terminated successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function terminateAllSessions(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { userId } = req.user!;

    await terminateAllUserSessions(userId);

    res.json({
      success: true,
      message: "All sessions terminated successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function getCurrentUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { userId } = req.user!;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        status: true,
        loginCount: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw createError("User not found", 404);
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}
