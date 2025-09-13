import { Request, Response, NextFunction } from "express";
import { authenticateToken } from "../../src/middleware/auth";

// Extend Request interface for auth middleware
declare module "express" {
  interface Request {
    user?: {
      userId: string;
      sessionId: string;
    };
  }
}
import {
  validateBody,
  validateQuery,
  validateParams,
} from "../../src/middleware/validation";
import {
  createUserSchema,
  paginationSchema,
  userIdParamSchema,
} from "../../src/schemas/validation";
import { createTestUser, createTestSession } from "../utils/testHelpers";
import { createSession } from "../../src/config/auth";

// Mock the response object
const mockResponse = () => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

// Mock the next function
const mockNext = jest.fn() as NextFunction;

describe("Middleware", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("authenticateToken", () => {
    it("should authenticate valid token", async () => {
      const user = await createTestUser();
      const token = await createSession(user.id);

      const req = {
        headers: { authorization: `Bearer ${token}` },
      } as unknown as Request;

      const res = mockResponse();

      await authenticateToken(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(req.user).toBeDefined();
      expect(req.user?.userId).toBe(user.id);
    });

    it("should reject request without token", async () => {
      const req = {
        headers: {},
      } as unknown as Request;

      const res = mockResponse();

      await authenticateToken(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: "Access token required",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("should reject request with invalid token", async () => {
      const req = {
        headers: { authorization: "Bearer invalid-token" },
      } as unknown as Request;

      const res = mockResponse();

      await authenticateToken(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        error: "Invalid or expired token",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it("should reject request with malformed authorization header", async () => {
      const req = {
        headers: { authorization: "InvalidFormat" },
      } as unknown as Request;

      const res = mockResponse();

      await authenticateToken(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        error: "Access token required",
      });
    });
  });

  describe("validateBody", () => {
    it("should validate valid body data", () => {
      const req = {
        body: {
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          password: "password123",
          confirmPassword: "password123",
        },
      } as unknown as Request;

      const res = mockResponse();

      validateBody(createUserSchema)(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(req.body).toEqual(
        expect.objectContaining({
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          password: "password123",
          confirmPassword: "password123",
        })
      );
    });

    it("should reject invalid body data", () => {
      const req = {
        body: {
          firstName: "",
          lastName: "",
          email: "invalid-email",
          password: "123",
          confirmPassword: "456",
        },
      } as unknown as Request;

      const res = mockResponse();

      validateBody(createUserSchema)(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Validation error",
        details: expect.any(Array),
      });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe("validateQuery", () => {
    it("should validate valid query parameters", () => {
      const req = {
        query: { page: "1", limit: "10" },
      } as unknown as Request;

      const res = mockResponse();

      validateQuery(paginationSchema)(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(req.query).toEqual({
        page: 1,
        limit: 10,
      });
    });

    it("should use default values for missing parameters", () => {
      const req = {
        query: {},
      } as unknown as Request;

      const res = mockResponse();

      validateQuery(paginationSchema)(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(req.query).toEqual({});
    });

    it("should reject invalid query parameters", () => {
      const req = {
        query: { page: "invalid", limit: "invalid" },
      } as unknown as Request;

      const res = mockResponse();

      validateQuery(paginationSchema)(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Query validation error",
        details: expect.any(Array),
      });
    });
  });

  describe("validateParams", () => {
    it("should validate valid parameters", () => {
      const req = {
        params: { id: "valid-id" },
      } as unknown as Request;

      const res = mockResponse();

      validateParams(userIdParamSchema)(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(req.params).toEqual({ id: "valid-id" });
    });

    it("should reject invalid parameters", () => {
      const req = {
        params: { id: "" },
      } as unknown as Request;

      const res = mockResponse();

      validateParams(userIdParamSchema)(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Parameter validation error",
        details: expect.any(Array),
      });
    });
  });
});
