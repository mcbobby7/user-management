import { Request, Response, NextFunction } from "express";
import { verifySession } from "../config/auth";

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    sessionId: string;
  };
}

export async function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  const session = await verifySession(token);
  if (!session) {
    return res.status(403).json({ error: "Invalid or expired token" });
  }

  req.user = {
    userId: session.userId,
    sessionId: session.sessionId,
  };

  next();
}
