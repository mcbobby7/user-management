import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "./database";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

export interface SessionPayload {
  userId: string;
  sessionId: string;
  iat: number;
  exp: number;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function createSession(userId: string): Promise<string> {
  // Create session in database
  const session = await prisma.session.create({
    data: {
      userId,
    },
  });

  // Create JWT token
  const token = jwt.sign({ userId, sessionId: session.id }, JWT_SECRET, {
    expiresIn: "7d",
  });

  return token;
}

export async function verifySession(
  token: string
): Promise<SessionPayload | null> {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as SessionPayload;

    // Verify session exists and is not terminated
    const session = await prisma.session.findFirst({
      where: {
        id: payload.sessionId,
        userId: payload.userId,
        terminatedAt: null,
      },
    });

    if (!session) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function terminateSession(sessionId: string): Promise<void> {
  try {
    await prisma.session.update({
      where: { id: sessionId },
      data: { terminatedAt: new Date() },
    });
  } catch (error) {
    // Ignore if session doesn't exist (already terminated or never existed)
  }
}

export async function terminateAllUserSessions(userId: string): Promise<void> {
  await prisma.session.updateMany({
    where: {
      userId,
      terminatedAt: null,
    },
    data: { terminatedAt: new Date() },
  });
}

export function generateAccessToken(sessionId: string): string {
  return jwt.sign({ sessionId }, JWT_SECRET, {
    expiresIn: "7d",
  });
}
