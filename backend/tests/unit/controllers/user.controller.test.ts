import { Request, Response, NextFunction } from "express";
import { UserStatus } from "@prisma/client";
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  signIn,
} from "../../../src/controllers/userController";
import { prisma } from "../../setup";
import { createTestUser, generateValidEmail } from "../../utils/testHelpers";

// Mock the response object
const mockResponse = () => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

// Mock the next function
const mockNext = jest.fn() as NextFunction;

describe("User Controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createUser", () => {
    it("should create a new user successfully", async () => {
      const req = {
        body: {
          firstName: "John",
          lastName: "Doe",
          email: generateValidEmail(),
          password: "SecurePassword123!",
          confirmPassword: "SecurePassword123!",
        },
      } as unknown as Request;

      const res = mockResponse();

      await createUser(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          firstName: "John",
          lastName: "Doe",
          email: req.body.email,
          status: UserStatus.ACTIVE,
        }),
      });

      // Verify user was created in database
      const user = await prisma.user.findUnique({
        where: { email: req.body.email },
      });
      expect(user).toBeDefined();
    });

    it("should reject user with existing email", async () => {
      const existingUser = await createTestUser();

      const req = {
        body: {
          firstName: "Jane",
          lastName: "Smith",
          email: existingUser.email,
          password: "SecurePassword123!",
          confirmPassword: "SecurePassword123!",
        },
      } as unknown as Request;

      const res = mockResponse();

      await createUser(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "User with this email already exists",
          statusCode: 409,
        })
      );
    });

    it("should create user with valid data", async () => {
      const req = {
        body: {
          firstName: "John",
          lastName: "Doe",
          email: generateValidEmail(),
          password: "SecurePassword123!",
          confirmPassword: "SecurePassword123!",
        },
      } as unknown as Request;

      const res = mockResponse();

      await createUser(req, res, mockNext);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            email: req.body.email,
            firstName: req.body.firstName,
            lastName: req.body.lastName,
          }),
        })
      );
    });
  });

  describe("getAllUsers", () => {
    it("should return paginated users", async () => {
      // Create test users
      await createTestUser({ email: "user1@example.com" });
      await createTestUser({ email: "user2@example.com" });
      await createTestUser({ email: "user3@example.com" });

      const req = {
        query: { page: "1", limit: "2" },
      } as unknown as Request;

      const res = mockResponse();

      await getAllUsers(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.arrayContaining([
          expect.objectContaining({
            id: expect.any(String),
            firstName: expect.any(String),
            lastName: expect.any(String),
            email: expect.any(String),
          }),
        ]),
        pagination: {
          page: 1,
          limit: 2,
          total: 3,
          pages: 2,
        },
      });
    });

    it("should use default pagination values", async () => {
      const req = { query: {} } as unknown as Request;
      const res = mockResponse();

      await getAllUsers(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Array),
        pagination: {
          page: 1,
          limit: 6,
          total: 0,
          pages: 0,
        },
      });
    });
  });

  describe("getUserById", () => {
    it("should return user by id", async () => {
      const user = await createTestUser();

      const req = {
        params: { id: user.id },
      } as unknown as Request;

      const res = mockResponse();

      await getUserById(req, res, mockNext);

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
        params: { id: "non-existent-id" },
      } as unknown as Request;

      const res = mockResponse();

      await getUserById(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "User not found",
          statusCode: 404,
        })
      );
    });
  });

  describe("updateUser", () => {
    it("should update user successfully", async () => {
      const user = await createTestUser();

      const req = {
        params: { id: user.id },
        body: {
          firstName: "Updated",
          lastName: "Name",
          email: generateValidEmail(),
        },
      } as unknown as Request;

      const res = mockResponse();

      await updateUser(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          id: user.id,
          firstName: "Updated",
          lastName: "Name",
        }),
      });
    });

    it("should reject updating name for inactive user", async () => {
      const user = await createTestUser({ status: UserStatus.INACTIVE });

      const req = {
        params: { id: user.id },
        body: {
          firstName: "Updated",
          lastName: "Name",
        },
      } as unknown as Request;

      const res = mockResponse();

      await updateUser(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Cannot update first name or last name for inactive users",
          statusCode: 400,
        })
      );
    });

    it("should reject updating to existing email", async () => {
      const user1 = await createTestUser({ email: "user1@example.com" });
      const user2 = await createTestUser({ email: "user2@example.com" });

      const req = {
        params: { id: user1.id },
        body: {
          email: user2.email,
        },
      } as unknown as Request;

      const res = mockResponse();

      await updateUser(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Email already exists",
          statusCode: 409,
        })
      );
    });
  });

  describe("deleteUser", () => {
    it("should delete user successfully", async () => {
      const user = await createTestUser();

      const req = {
        params: { id: user.id },
      } as unknown as Request;

      const res = mockResponse();

      await deleteUser(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "User deleted successfully",
      });

      // Verify user was deleted
      const deletedUser = await prisma.user.findUnique({
        where: { id: user.id },
      });
      expect(deletedUser).toBeNull();
    });

    it("should return 404 for non-existent user", async () => {
      const req = {
        params: { id: "non-existent-id" },
      } as unknown as Request;

      const res = mockResponse();

      await deleteUser(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "User not found",
          statusCode: 404,
        })
      );
    });
  });

  describe("signIn", () => {
    it("should sign in user successfully", async () => {
      const user = await createTestUser({
        email: "test@example.com",
        passwordHash: await require("bcryptjs").hash("password123", 12),
      });

      const req = {
        body: {
          email: "test@example.com",
          password: "password123",
        },
      } as unknown as Request;

      const res = mockResponse();

      await signIn(req, res, mockNext);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.objectContaining({
          token: expect.any(String),
          user: expect.objectContaining({
            id: user.id,
            email: user.email,
            loginCount: user.loginCount + 1,
          }),
        }),
      });
    });

    it("should reject invalid credentials", async () => {
      const req = {
        body: {
          email: "nonexistent@example.com",
          password: "wrongpassword",
        },
      } as unknown as Request;

      const res = mockResponse();

      await signIn(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Invalid credentials",
          statusCode: 401,
        })
      );
    });

    it("should reject inactive user", async () => {
      const user = await createTestUser({
        email: "inactive@example.com",
        status: UserStatus.INACTIVE,
        passwordHash: await require("bcryptjs").hash("password123", 12),
      });

      const req = {
        body: {
          email: "inactive@example.com",
          password: "password123",
        },
      } as unknown as Request;

      const res = mockResponse();

      await signIn(req, res, mockNext);

      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Account is inactive",
          statusCode: 401,
        })
      );
    });
  });
});
