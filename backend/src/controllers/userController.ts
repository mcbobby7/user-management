import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/database";
import { hashPassword, verifyPassword, createSession } from "../config/auth";
import { createError } from "../middleware/errorHandler";
import { UserStatus } from "@prisma/client";
import {
  CreateUserInput,
  UpdateUserInput,
  SignInInput,
  PaginationQuery,
} from "../schemas/validation";

export async function createUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userData: CreateUserInput = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email },
    });

    if (existingUser) {
      throw createError("User with this email already exists", 409);
    }

    // Hash password
    const passwordHash = await hashPassword(userData.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        passwordHash,
        status: UserStatus.ACTIVE,
      },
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

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllUsers(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { page = 1, limit = 6 }: PaginationQuery = req.query;
    const parsedPage = typeof page === 'string' ? parseInt(page, 10) : page;
    const parsedLimit = typeof limit === 'string' ? parseInt(limit, 10) : limit;
    const skip = (parsedPage - 1) * parsedLimit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: parsedLimit,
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
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count(),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        pages: Math.ceil(total / parsedLimit),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getUserById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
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

export async function updateUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const updateData: UpdateUserInput = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw createError("User not found", 404);
    }

    // Domain validation: Cannot update first/last name if user is inactive
    if (existingUser.status === UserStatus.INACTIVE) {
      if (
        updateData.firstName !== undefined ||
        updateData.lastName !== undefined
      ) {
        throw createError(
          "Cannot update first name or last name for inactive users",
          400
        );
      }
    }

    // Check if email is being updated and if it already exists
    if (updateData.email && updateData.email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: updateData.email },
      });

      if (emailExists) {
        throw createError("Email already exists", 409);
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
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

    res.json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw createError("User not found", 404);
    }

    // Delete user (sessions will be cascade deleted)
    await prisma.user.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function signIn(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password }: SignInInput = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw createError("Invalid credentials", 401);
    }

    // Check if user is active
    if (user.status === UserStatus.INACTIVE) {
      throw createError("Account is inactive", 401);
    }

    // Verify password
    const isValidPassword = await verifyPassword(password, user.passwordHash);
    if (!isValidPassword) {
      throw createError("Invalid credentials", 401);
    }

    // Create session
    const token = await createSession(user.id);

    // Update login count
    await prisma.user.update({
      where: { id: user.id },
      data: { loginCount: { increment: 1 } },
    });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          status: user.status,
          loginCount: user.loginCount + 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
