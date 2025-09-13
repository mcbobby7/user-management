import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

// Load test environment variables
dotenv.config({ path: "./env.test" });

// Set test environment
process.env.NODE_ENV = "test";

// Global test database client
const prisma = new PrismaClient();

// Cleanup after all tests
afterAll(async () => {
  await prisma.$disconnect();
});

// Clean database before each test
beforeEach(async () => {
  try {
    // Clean up all data
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
  } catch (error) {
    // Ignore cleanup errors for now
    console.warn("Database cleanup warning:", error);
  }
});

// Export prisma for use in tests
export { prisma };
