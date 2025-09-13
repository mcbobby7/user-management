import { prisma } from "../setup";
import { UserStatus } from "@prisma/client";
import { hashPassword, generateAccessToken } from "../../src/config/auth";

export interface TestUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  status: UserStatus;
  loginCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TestSession {
  id: string;
  userId: string;
  createdAt: Date;
  terminatedAt: Date | null;
}

export async function createTestUser(
  userData: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    passwordHash: string;
    status: UserStatus;
  }> = {}
): Promise<TestUser> {
  const password = userData.password || "SecurePassword123!";
  const hashedPassword = userData.passwordHash || await hashPassword(password);
  
  const defaultUser = {
    firstName: userData.firstName || "John",
    lastName: userData.lastName || "Doe",
    email: userData.email || generateValidEmail(),
    passwordHash: hashedPassword,
    status: userData.status || UserStatus.ACTIVE,
    loginCount: 0,
  };

  return await prisma.user.create({
    data: defaultUser,
  });
}

export async function createTestSession(userId: string): Promise<TestSession> {
  return await prisma.session.create({
    data: {
      userId,
    },
  });
}

export async function createTestUserWithSession(
  userData: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    status: UserStatus;
  }> = {}
) {
  const user = await createTestUser(userData);
  const session = await createTestSession(user.id);
  const token = generateAccessToken(session.id);
  return { user, session, token };
}

export function generateValidEmail(): string {
  return `test-${Date.now()}-${Math.random()
    .toString(36)
    .substring(7)}@example.com`;
}

export function generateValidPassword(): string {
  return "ValidPassword123!";
}

export function generateInvalidEmail(): string {
  return "invalid-email";
}

export function generateInvalidPassword(): string {
  return "123"; // Too short
}

export function generateWeakPassword(): string {
  return "password"; // No uppercase, numbers, or special chars
}

export const validUserData = {
  firstName: "Jane",
  lastName: "Smith",
  email: "jane.smith@example.com",
  password: "SecurePassword123!",
  confirmPassword: "SecurePassword123!",
};

export const invalidUserData = {
  firstName: "",
  lastName: "",
  email: "invalid-email",
  password: "123",
  confirmPassword: "456",
};

export const validSignInData = {
  email: "jane.smith@example.com",
  password: "SecurePassword123!",
};

export const invalidSignInData = {
  email: "nonexistent@example.com",
  password: "wrongpassword",
};
