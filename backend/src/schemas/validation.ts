import { z } from "zod";

// User validation schemas
export const createUserSchema = z
  .object({
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(50, "First name too long"),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .max(50, "Last name too long"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const updateUserSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name too long")
    .optional(),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name too long")
    .optional(),
  email: z.string().email("Invalid email address").optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const createSessionSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
});

export const paginationSchema = z.object({
  page: z.string().transform(Number).pipe(z.number().min(1)).optional(),
  limit: z
    .string()
    .transform(Number)
    .pipe(z.number().min(1).max(100))
    .optional(),
});

export const userIdParamSchema = z.object({
  id: z.string().min(1, "User ID is required"),
});

export const sessionIdParamSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
});

// Type exports
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type PaginationQuery = z.infer<typeof paginationSchema>;
