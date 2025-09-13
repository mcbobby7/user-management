import request from "supertest";
import app from "../../src/index";
import { prisma } from "../setup";

describe("User Management E2E Tests", () => {
  let authToken: string;
  let testUserId: string;

  beforeEach(async () => {
    // Clean database
    try {
      await prisma.session.deleteMany();
      await prisma.user.deleteMany();
    } catch (error) {
      console.warn("Cleanup warning:", error);
    }

    // Create and login a test user for authenticated requests
    const userData = {
      firstName: "Admin",
      lastName: "User",
      email: `admin-${Date.now()}@example.com`,
      password: "SecurePassword123!",
      confirmPassword: "SecurePassword123!",
    };

    // Register user
    const registerResponse = await request(app)
      .post("/api/users/signup")
      .send(userData);

    testUserId = registerResponse.body.data.id;

    // Login to get token
    const loginResponse = await request(app)
      .post("/api/users/signin")
      .send({
        email: userData.email,
        password: userData.password,
      });

    authToken = loginResponse.body.data.token;
  });

  describe("User Profile", () => {
    test("should get current user profile", async () => {
      const response = await request(app)
        .get("/api/sessions/me")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.id).toBe(testUserId);
      expect(response.body.data.firstName).toBe("Admin");
      expect(response.body.data.password).toBeUndefined();
    });
  });

  describe("User Listing", () => {
    test("should get users list with pagination", async () => {
      // Create additional test users
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post("/api/users/signup")
          .send({
            firstName: `User${i}`,
            lastName: "Test",
            email: `user${i}-${Date.now()}@example.com`,
            password: "SecurePassword123!",
            confirmPassword: "SecurePassword123!",
          });
      }

      const response = await request(app)
        .get("/api/users?page=1&limit=5")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(5);
    });

    test("should validate pagination parameters", async () => {
      // Invalid page
      await request(app)
        .get("/api/users?page=0")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(400);

      // Invalid limit
      await request(app)
        .get("/api/users?limit=0")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(400);

      // Limit too high
      await request(app)
        .get("/api/users?limit=101")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(400);
    });
  });

  describe("User Details", () => {
    test("should get specific user by ID", async () => {
      const response = await request(app)
        .get(`/api/users/${testUserId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.id).toBe(testUserId);
      expect(response.body.data.firstName).toBe("Admin");
    });

    test("should reject invalid user ID format", async () => {
      const response = await request(app)
        .get("/api/users/invalid-id")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.error).toBeDefined();
    });

    test("should handle non-existent user", async () => {
      const response = await request(app)
        .get("/api/users/usr_nonexistent123")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.error).toBeDefined();
    });
  });

  describe("User Updates", () => {
    test("should update user information", async () => {
      const updateData = {
        firstName: "UpdatedAdmin",
        lastName: "UpdatedUser",
      };

      const response = await request(app)
        .put(`/api/users/${testUserId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.data.firstName).toBe("UpdatedAdmin");
      expect(response.body.data.lastName).toBe("UpdatedUser");
    });

    test("should reject updating to existing email", async () => {
      // Create another user first
      const anotherUser = await request(app)
        .post("/api/users/signup")
        .send({
          firstName: "Another",
          lastName: "User",
          email: `another-${Date.now()}@example.com`,
          password: "SecurePassword123!",
          confirmPassword: "SecurePassword123!",
        });

      // Try to update first user's email to second user's email
      const response = await request(app)
        .put(`/api/users/${testUserId}`)
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          email: anotherUser.body.data.email,
        })
        .expect(409);

      expect(response.body.error).toContain("already exists");
    });
  });

  describe("Public Registration", () => {
    test("should allow public user registration", async () => {
      const newUserData = {
        firstName: "New",
        lastName: "User",
        email: `newuser-${Date.now()}@example.com`,
        password: "SecurePassword123!",
        confirmPassword: "SecurePassword123!",
      };

      const response = await request(app)
        .post("/api/users/signup")
        .send(newUserData)
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.email).toBe(newUserData.email);
      expect(response.body.data.firstName).toBe(newUserData.firstName);
      expect(response.body.data.password).toBeUndefined();
    });
  });

  describe("Authorization", () => {
    test("should require authentication for protected endpoints", async () => {
      // Test without auth token
      await request(app)
        .get("/api/users")
        .expect(401);

      await request(app)
        .get("/api/sessions/me")
        .expect(401);

      await request(app)
        .put(`/api/users/${testUserId}`)
        .send({ firstName: "Test" })
        .expect(401);
    });
  });
});