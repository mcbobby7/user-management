import { Request, Response, NextFunction } from "express";

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export function createError(
  message: string,
  statusCode: number = 500
): AppError {
  const error: AppError = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
}

export function errorHandler(
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { statusCode = 500, message } = error;

  if (process.env.NODE_ENV !== "test") {
    console.error("Error:", {
      message,
      statusCode,
      stack: error.stack,
      url: req.url,
      method: req.method,
    });
  }

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
}

export function notFound(req: Request, res: Response, next: NextFunction) {
  const error = createError(`Not found - ${req.originalUrl}`, 404);
  next(error);
}
