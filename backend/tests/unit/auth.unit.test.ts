import {
  hashPassword,
  verifyPassword,
  createSession,
  verifySession,
  terminateSession,
} from "../../src/config/auth";
import { prisma } from "../setup";
import { createTestUser } from "../utils/testHelpers";

describe("Authentication Utilities", () => {
  describe("hashPassword", () => {
    it("should hash a password", async () => {
      const password = "testpassword123";
      const hashedPassword = await hashPassword(password);

      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(0);
    });

    it("should produce different hashes for the same password", async () => {
      const password = "testpassword123";
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      expect(hash1).not.toBe(hash2);
    });
  });

  describe("verifyPassword", () => {
    it("should verify a correct password", async () => {
      const password = "testpassword123";
      const hashedPassword = await hashPassword(password);

      const isValid = await verifyPassword(password, hashedPassword);
      expect(isValid).toBe(true);
    });

    it("should reject an incorrect password", async () => {
      const password = "testpassword123";
      const wrongPassword = "wrongpassword";
      const hashedPassword = await hashPassword(password);

      const isValid = await verifyPassword(wrongPassword, hashedPassword);
      expect(isValid).toBe(false);
    });

    it("should handle empty password", async () => {
      const password = "testpassword123";
      const hashedPassword = await hashPassword(password);

      const isValid = await verifyPassword("", hashedPassword);
      expect(isValid).toBe(false);
    });
  });

  describe("createSession", () => {
    it("should create a session and return a JWT token", async () => {
      const user = await createTestUser();

      const token = await createSession(user.id);

      expect(token).toBeDefined();
      expect(typeof token).toBe("string");

      // Verify session was created in database
      const session = await prisma.session.findFirst({
        where: { userId: user.id },
      });

      expect(session).toBeDefined();
      expect(session?.userId).toBe(user.id);
      expect(session?.terminatedAt).toBeNull();
    });

    it("should create different tokens for different users", async () => {
      const user1 = await createTestUser({ email: "user1@example.com" });
      const user2 = await createTestUser({ email: "user2@example.com" });

      const token1 = await createSession(user1.id);
      const token2 = await createSession(user2.id);

      expect(token1).not.toBe(token2);
    });
  });

  describe("verifySession", () => {
    it("should verify a valid session token", async () => {
      const user = await createTestUser();
      const token = await createSession(user.id);

      const sessionPayload = await verifySession(token);

      expect(sessionPayload).toBeDefined();
      expect(sessionPayload?.userId).toBe(user.id);
      expect(sessionPayload?.sessionId).toBeDefined();
    });

    it("should return null for invalid token", async () => {
      const sessionPayload = await verifySession("invalid-token");
      expect(sessionPayload).toBeNull();
    });

    it("should return null for expired token", async () => {
      // Create a token with very short expiration
      const user = await createTestUser();
      const session = await prisma.session.create({
        data: { userId: user.id },
      });

      // Manually create an expired token
      const jwt = require("jsonwebtoken");
      const expiredToken = jwt.sign(
        { userId: user.id, sessionId: session.id },
        process.env.JWT_SECRET,
        { expiresIn: "-1h" } // Expired 1 hour ago
      );

      const sessionPayload = await verifySession(expiredToken);
      expect(sessionPayload).toBeNull();
    });

    it("should return null for terminated session", async () => {
      const user = await createTestUser();
      const token = await createSession(user.id);

      // Terminate the session
      const session = await prisma.session.findFirst({
        where: { userId: user.id },
      });

      if (session) {
        await prisma.session.update({
          where: { id: session.id },
          data: { terminatedAt: new Date() },
        });
      }

      const sessionPayload = await verifySession(token);
      expect(sessionPayload).toBeNull();
    });
  });

  describe("terminateSession", () => {
    it("should terminate a session", async () => {
      const user = await createTestUser();
      const session = await prisma.session.create({
        data: { userId: user.id },
      });

      await terminateSession(session.id);

      const updatedSession = await prisma.session.findUnique({
        where: { id: session.id },
      });

      expect(updatedSession?.terminatedAt).toBeDefined();
      expect(updatedSession?.terminatedAt).not.toBeNull();
    });

    it("should handle terminating non-existent session", async () => {
      const nonExistentSessionId = "non-existent-id";

      // Should not throw an error
      await expect(
        terminateSession(nonExistentSessionId)
      ).resolves.not.toThrow();
    });
  });
});
