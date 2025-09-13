import {
  createUserSchema,
  updateUserSchema,
  signInSchema,
  createSessionSchema,
  paginationSchema,
  userIdParamSchema,
} from "../../src/schemas/validation";

describe("Validation Schemas", () => {
  describe("createUserSchema", () => {
    it("should validate valid user data", () => {
      const validData = {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
        password: "SecurePassword123!",
        confirmPassword: "SecurePassword123!",
      };

      const result = createUserSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it("should reject empty first name", () => {
      const invalidData = {
        firstName: "",
        lastName: "Doe",
        email: "john.doe@example.com",
        password: "SecurePassword123!",
        confirmPassword: "SecurePassword123!",
      };

      const result = createUserSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["firstName"],
            message: "First name is required",
          })
        );
      }
    });

    it("should reject first name too long", () => {
      const invalidData = {
        firstName: "A".repeat(51),
        lastName: "Doe",
        email: "john.doe@example.com",
        password: "SecurePassword123!",
        confirmPassword: "SecurePassword123!",
      };

      const result = createUserSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["firstName"],
            message: "First name too long",
          })
        );
      }
    });

    it("should reject invalid email", () => {
      const invalidData = {
        firstName: "John",
        lastName: "Doe",
        email: "invalid-email",
        password: "SecurePassword123!",
        confirmPassword: "SecurePassword123!",
      };

      const result = createUserSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["email"],
            message: "Invalid email address",
          })
        );
      }
    });

    it("should reject password too short", () => {
      const invalidData = {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
        password: "123",
        confirmPassword: "123",
      };

      const result = createUserSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["password"],
            message: "Password must be at least 8 characters",
          })
        );
      }
    });

    it("should reject mismatched passwords", () => {
      const invalidData = {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
        password: "SecurePassword123!",
        confirmPassword: "DifferentPassword123!",
      };

      const result = createUserSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["confirmPassword"],
            message: "Passwords don't match",
          })
        );
      }
    });
  });

  describe("updateUserSchema", () => {
    it("should validate valid update data", () => {
      const validData = {
        firstName: "Updated",
        lastName: "Name",
        email: "updated@example.com",
        status: "ACTIVE" as const,
      };

      const result = updateUserSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it("should validate partial update data", () => {
      const validData = {
        firstName: "Updated",
      };

      const result = updateUserSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it("should validate empty object", () => {
      const validData = {};

      const result = updateUserSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it("should reject invalid status", () => {
      const invalidData = {
        status: "INVALID_STATUS",
      };

      const result = updateUserSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["status"],
          })
        );
      }
    });

    it("should reject invalid email", () => {
      const invalidData = {
        email: "invalid-email",
      };

      const result = updateUserSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["email"],
            message: "Invalid email address",
          })
        );
      }
    });
  });

  describe("signInSchema", () => {
    it("should validate valid sign in data", () => {
      const validData = {
        email: "john.doe@example.com",
        password: "password123",
      };

      const result = signInSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it("should reject invalid email", () => {
      const invalidData = {
        email: "invalid-email",
        password: "password123",
      };

      const result = signInSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["email"],
            message: "Invalid email address",
          })
        );
      }
    });

    it("should reject empty password", () => {
      const invalidData = {
        email: "john.doe@example.com",
        password: "",
      };

      const result = signInSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["password"],
            message: "Password is required",
          })
        );
      }
    });
  });

  describe("createSessionSchema", () => {
    it("should validate valid session data", () => {
      const validData = {
        userId: "valid-user-id",
      };

      const result = createSessionSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it("should reject empty user ID", () => {
      const invalidData = {
        userId: "",
      };

      const result = createSessionSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["userId"],
            message: "User ID is required",
          })
        );
      }
    });
  });

  describe("paginationSchema", () => {
    it("should validate valid pagination data", () => {
      const validData = {
        page: "1",
        limit: "10",
      };

      const result = paginationSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({
          page: 1,
          limit: 10,
        });
      }
    });

    it("should validate partial pagination data", () => {
      const validData = {
        page: "2",
      };

      const result = paginationSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({
          page: 2,
        });
      }
    });

    it("should validate empty pagination data", () => {
      const validData = {};

      const result = paginationSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({});
      }
    });

    it("should reject invalid page number", () => {
      const invalidData = {
        page: "0",
      };

      const result = paginationSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["page"],
          })
        );
      }
    });

    it("should reject limit too high", () => {
      const invalidData = {
        limit: "101",
      };

      const result = paginationSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["limit"],
          })
        );
      }
    });
  });

  describe("userIdParamSchema", () => {
    it("should validate valid user ID", () => {
      const validData = {
        id: "valid-user-id",
      };

      const result = userIdParamSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it("should reject empty user ID", () => {
      const invalidData = {
        id: "",
      };

      const result = userIdParamSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            path: ["id"],
            message: "User ID is required",
          })
        );
      }
    });
  });
});
