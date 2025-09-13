import { Request, Response, NextFunction } from "express";
import { UserStatus } from "@prisma/client";
import {
  createUserSession,
  terminateUserSession,
  terminateCurrentSession,
  terminateAllSessions,
  getCurrentUser,
} from "../../../src/controllers/sessionController";
import { prisma } from "../../setup";
import { createTestUser, createTestSession } from "../../utils/testHelpers";

// Mock the response object
const mockResponse = () => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

// Mock the next function
const mockNext = jest.fn() as NextFunction;

describe("Session Controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createUserSession", () => {
    it("should create session for active user", async () => {
      const user = await createTestUser();

      const req = {
        body: { userId: user.id },
      } as unknown as Request;

      const res = mockResponse();

      await createUserSession(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: { token: expect.any(String) },
      });

      // Verify session was created
      const session = await prisma.session.findFirst({
        where: { userId: user.id },
      });
      expect(session).toBeDefined();
    });

    it("should reject creating session for inactive user", async () => {
      const user = await createTestUser({ status: UserStatus.INACTIVE });

      const req = {
        body: { userId: user.id },
      } as unknown as Request;

      const res = mockResponse();

      await createUserSession(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Cannot create session for inactive user",
          statusCode: 400,
        })
      );
    });

    it("should reject creating session for non-existent user", async () => {
      const req = {
        body: { userId: "non-existent-id" },
      } as unknown as Request;

      const res = mockResponse();

      await createUserSession(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "User not found",
          statusCode: 404,
        })
      );
    });
  });

  describe("terminateUserSession", () => {
    it("should terminate session successfully", async () => {
      const user = await createTestUser();
      const session = await createTestSession(user.id);

      const req = {
        params: { sessionId: session.id },
      } as unknown as Request;

      const res = mockResponse();

      await terminateUserSession(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Session terminated successfully",
      });

      // Verify session was terminated
      const updatedSession = await prisma.session.findUnique({
        where: { id: session.id },
      });
      expect(updatedSession?.terminatedAt).toBeDefined();
    });

    it("should reject terminating non-existent session", async () => {
      const req = {
        params: { sessionId: "non-existent-id" },
      } as unknown as Request;

      const res = mockResponse();

      await terminateUserSession(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Session not found",
          statusCode: 404,
        })
      );
    });

    it("should reject terminating already terminated session", async () => {
      const user = await createTestUser();
      const session = await createTestSession(user.id);

      // Terminate the session first
      await prisma.session.update({
        where: { id: session.id },
        data: { terminatedAt: new Date() },
      });

      const req = {
        params: { sessionId: session.id },
      } as unknown as Request;

      const res = mockResponse();

      await terminateUserSession(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Session already terminated",
          statusCode: 400,
        })
      );
    });
  });

  describe("terminateCurrentSession", () => {
    it("should terminate current session successfully", async () => {
      const user = await createTestUser();
      const session = await createTestSession(user.id);

      const req = {
        user: { sessionId: session.id },
      } as any;

      const res = mockResponse();

      await terminateCurrentSession(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Session terminated successfully",
      });

      // Verify session was terminated
      const updatedSession = await prisma.session.findUnique({
        where: { id: session.id },
      });
      expect(updatedSession?.terminatedAt).toBeDefined();
    });
  });

  describe("terminateAllSessions", () => {
    it("should terminate all user sessions", async () => {
      const user = await createTestUser();
      const session1 = await createTestSession(user.id);
      const session2 = await createTestSession(user.id);

      const req = {
        user: { userId: user.id },
      } as any;

      const res = mockResponse();

      await terminateAllSessions(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "All sessions terminated successfully",
      });

      // Verify all sessions were terminated
      const sessions = await prisma.session.findMany({
        where: { userId: user.id },
      });

      sessions.forEach((session) => {
        expect(session.terminatedAt).toBeDefined();
      });
    });
  });

  describe("getCurrentUser", () => {
    it("should return current user", async () => {
      const user = await createTestUser();

      const req = {
        user: { userId: user.id },
      } as any;

      const res = mockResponse();

      await getCurrentUser(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        }),
      });
    });

    it("should return 404 for non-existent user", async () => {
      const req = {
        user: { userId: "non-existent-id" },
      } as any;

      const res = mockResponse();

      await getCurrentUser(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "User not found",
          statusCode: 404,
        })
      );
    });
  });
});
