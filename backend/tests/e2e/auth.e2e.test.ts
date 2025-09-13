import request from "supertest";
import app from "../../src/index";
import { prisma } from "../setup";

describe("Authentication E2E Tests", () => {
  beforeEach(async () => {
    // Clean database before each test
    try {
      await prisma.session.deleteMany();
      await prisma.user.deleteMany();
    } catch (error) {
      console.warn("Cleanup warning:", error);
    }
  });

  describe("User Registration", () => {
    test("should register a new user successfully", async () => {
      const userData = {
        firstName: "John",
        lastName: "Doe",
        email: `test-${Date.now()}@example.com`,
        password: "SecurePassword123!",
        confirmPassword: "SecurePassword123!",
      };

      const response = await request(app)
        .post("/api/users/signup")
        .send(userData)
        .expect(201);

      expect(response.body.data).toBeDefined();
      expect(response.body.data.email).toBe(userData.email);
      expect(response.body.data.firstName).toBe(userData.firstName);
      expect(response.body.data.password).toBeUndefined();
    });

    test("should reject registration with duplicate email", async () => {
      const userData = {
        firstName: "John",
        lastName: "Doe",
        email: `duplicate-${Date.now()}@example.com`,
        password: "SecurePassword123!",
        confirmPassword: "SecurePassword123!",
      };

      // Register first user
      await request(app)
        .post("/api/users/signup")
        .send(userData)
        .expect(201);

      // Try to register with same email
      const response = await request(app)
        .post("/api/users/signup")
        .send(userData)
        .expect(409);

      expect(response.body.error).toContain("already exists");
    });

    test("should reject registration with invalid data", async () => {
      const invalidData = {
        firstName: "",
        lastName: "Doe",
        email: "invalid-email",
        password: "weak",
        confirmPassword: "different",
      };

      const response = await request(app)
        .post("/api/users/signup")
        .send(invalidData)
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });

  describe("User Login", () => {
    let userEmail: string;
    let userPassword: string;

    beforeEach(async () => {
      // Create test user for login tests
      userEmail = `login-test-${Date.now()}@example.com`;
      userPassword = "SecurePassword123!";

      await request(app)
        .post("/api/users/signup")
        .send({
          firstName: "Login",
          lastName: "User",
          email: userEmail,
          password: userPassword,
          confirmPassword: userPassword,
        });
    });

    test("should login successfully with valid credentials", async () => {
      const response = await request(app)
        .post("/api/users/signin")
        .send({
          email: userEmail,
          password: userPassword,
        })
        .expect(200);

      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.user.email).toBe(userEmail);
      expect(response.body.data.user.password).toBeUndefined();
    });

    test("should reject login with invalid credentials", async () => {
      const response = await request(app)
        .post("/api/users/signin")
        .send({
          email: userEmail,
          password: "wrongpassword",
        })
        .expect(401);

      expect(response.body.error).toContain("Invalid credentials");
    });

    test("should reject login for non-existent user", async () => {
      const response = await request(app)
        .post("/api/users/signin")
        .send({
          email: "nonexistent@example.com",
          password: userPassword,
        })
        .expect(401);

      expect(response.body.error).toContain("Invalid credentials");
    });
  });

  describe("Authentication Flow", () => {
    let authToken: string;
    let userEmail: string;

    beforeEach(async () => {
      // Create and login user for auth flow tests
      userEmail = `auth-flow-${Date.now()}@example.com`;
      const userPassword = "SecurePassword123!";

      // Register user
      await request(app)
        .post("/api/users/signup")
        .send({
          firstName: "Auth",
          lastName: "User",
          email: userEmail,
          password: userPassword,
          confirmPassword: userPassword,
        });

      // Login to get token
      const loginResponse = await request(app)
        .post("/api/users/signin")
        .send({
          email: userEmail,
          password: userPassword,
        });

      authToken = loginResponse.body.data.token;
    });

    test("should access protected route with valid token", async () => {
      const response = await request(app)
        .get("/api/sessions/me")
        .set("Authorization", `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.email).toBe(userEmail);
    });

    test("should reject access without token", async () => {
      const response = await request(app)
        .get("/api/sessions/me")
        .expect(401);

      expect(response.body.error).toContain("Access token required");
    });

    test("should reject access with invalid token", async () => {
      const response = await request(app)
        .get("/api/sessions/me")
        .set("Authorization", "Bearer invalid_token");

      expect([401, 403]).toContain(response.status);
      expect(response.body.error).toBeDefined();
    });
  });
});