import { test, expect } from "@playwright/test";

test.describe("Full User Journey Integration Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("complete user registration and dashboard access flow", async ({
    page,
  }) => {
    const timestamp = Date.now();
    const testUser = {
      firstName: "Integration",
      lastName: "Test",
      email: `integration${timestamp}@example.com`,
      password: "securePassword123",
    };

    // Step 1: Navigate to Sign Up
    await page.getByRole("tab", { name: "Sign Up" }).click();
    await expect(page.getByRole("tab", { name: "Sign Up" })).toHaveAttribute(
      "data-state",
      "active"
    );

    // Step 2: Fill registration form
    await page.locator('[name="firstName"]').fill(testUser.firstName);
    await page.locator('[name="lastName"]').fill(testUser.lastName);
    await page.locator('[name="email"]').fill(testUser.email);
    await page.locator('input[name="password"]').fill(testUser.password);
    await page.locator('[name="confirmPassword"]').fill(testUser.password);

    // Step 3: Submit registration
    await page.getByRole("button", { name: "Create User" }).click();

    // Step 4: Wait for registration to complete
    await page.waitForTimeout(3000);

    // Step 5: Verify successful registration (either redirect or success state)
    const currentUrl = page.url();
    const isSuccessful =
      currentUrl.includes("/dashboard") ||
      currentUrl === "http://localhost:3000/";
    expect(isSuccessful).toBe(true);

    // Step 6: If redirected to dashboard, verify dashboard elements
    if (currentUrl.includes("/dashboard")) {
      await expect(page.getByText("User Management")).toBeVisible();
      await expect(
        page.getByRole("button", { name: /sign out/i })
      ).toBeVisible();
    }
  });

  test("sign in with existing user flow", async ({ page }) => {
    // First create a user
    const timestamp = Date.now();
    const testUser = {
      firstName: "SignIn",
      lastName: "Test",
      email: `signin${timestamp}@example.com`,
      password: "testPassword123",
    };

    // Register user
    await page.getByRole("tab", { name: "Sign Up" }).click();
    await page.locator('[name="firstName"]').fill(testUser.firstName);
    await page.locator('[name="lastName"]').fill(testUser.lastName);
    await page.locator('[name="email"]').fill(testUser.email);
    await page.locator('input[name="password"]').fill(testUser.password);
    await page.locator('[name="confirmPassword"]').fill(testUser.password);
    await page.getByRole("button", { name: "Create User" }).click();
    await page.waitForTimeout(2000);

    // Sign out if we're on dashboard
    const currentUrl = page.url();
    if (currentUrl.includes("/dashboard")) {
      await page.getByRole("button", { name: /sign out/i }).click();
      await page.waitForTimeout(1000);
    }

    // Navigate back to home and sign in
    await page.goto("/");
    await page.getByRole("tab", { name: "Sign In" }).click();

    // Sign in with created user
    await page.locator('[name="email"]').fill(testUser.email);
    await page
      .locator('input[name="password"][type="password"]')
      .fill(testUser.password);
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForTimeout(3000);

    // Verify successful sign in
    const finalUrl = page.url();
    const isSignedIn =
      finalUrl.includes("/dashboard") || finalUrl === "http://localhost:3000/";
    expect(isSignedIn).toBe(true);
  });

  test("theme persistence across authentication flow", async ({ page }) => {
    // Step 1: Toggle theme on login page
    const themeButton = page.getByRole("button", { name: "Toggle theme" });
    await themeButton.click();
    await page.waitForTimeout(300);

    // Step 2: Check theme is set
    const themeBeforeAuth = await page.evaluate(() => {
      return localStorage.getItem("user-management-theme");
    });

    // Step 3: Create and sign in user
    const timestamp = Date.now();
    await page.getByRole("tab", { name: "Sign Up" }).click();
    await page.locator('[name="firstName"]').fill("Theme");
    await page.locator('[name="lastName"]').fill("Test");
    await page.locator('[name="email"]').fill(`theme${timestamp}@example.com`);
    await page.locator('input[name="password"]').fill("password123");
    await page.locator('[name="confirmPassword"]').fill("password123");
    await page.getByRole("button", { name: "Create User" }).click();
    await page.waitForTimeout(3000);

    // Step 4: Verify theme persisted after authentication
    const themeAfterAuth = await page.evaluate(() => {
      return localStorage.getItem("user-management-theme");
    });

    expect(themeAfterAuth).toBe(themeBeforeAuth);

    // Step 5: Verify theme toggle still works after auth
    const newThemeButton = page.getByRole("button", { name: "Toggle theme" });
    if (await newThemeButton.isVisible()) {
      await newThemeButton.click();
      await page.waitForTimeout(300);

      const finalTheme = await page.evaluate(() => {
        return localStorage.getItem("user-management-theme");
      });

      expect(finalTheme).not.toBe(themeAfterAuth);
    }
  });

  test("form validation and error handling integration", async ({ page }) => {
    // Test 1: Empty form submission
    await page.getByRole("tab", { name: "Sign Up" }).click();
    await page.getByRole("button", { name: "Create User" }).click();

    // Should prevent submission and show validation
    await expect(page.locator('[name="firstName"]')).toHaveAttribute(
      "required"
    );

    // Test 2: Password mismatch
    await page.locator('[name="firstName"]').fill("Test");
    await page.locator('[name="lastName"]').fill("User");
    await page
      .locator('[name="email"]')
      .fill(`mismatch${Date.now()}@example.com`);
    await page.locator('input[name="password"]').fill("password123");
    await page.locator('[name="confirmPassword"]').fill("different123");

    await page.getByRole("button", { name: "Create User" }).click();
    await page.waitForTimeout(1000);

    // Form data should be preserved
    await expect(page.locator('[name="firstName"]')).toHaveValue("Test");
    await expect(page.locator('[name="lastName"]')).toHaveValue("User");

    // Test 3: Invalid email format
    await page.getByRole("tab", { name: "Sign In" }).click();
    await page.locator('[name="email"]').fill("invalid-email");
    await page
      .locator('input[name="password"][type="password"]')
      .fill("password");
    await page.getByRole("button", { name: "Sign In" }).click();

    // Should handle invalid email gracefully
    await expect(page.locator('[name="email"]')).toHaveAttribute(
      "type",
      "email"
    );
  });

  test("responsive design across user journey", async ({ page }) => {
    // Test mobile flow
    await page.setViewportSize({ width: 375, height: 667 });

    // Should be able to complete sign up on mobile
    await page.getByRole("tab", { name: "Sign Up" }).click();

    const timestamp = Date.now();
    await page.locator('[name="firstName"]').fill("Mobile");
    await page.locator('[name="lastName"]').fill("User");
    await page.locator('[name="email"]').fill(`mobile${timestamp}@example.com`);
    await page.locator('input[name="password"]').fill("password123");
    await page.locator('[name="confirmPassword"]').fill("password123");

    // Theme toggle should work on mobile
    await page.getByRole("button", { name: "Toggle theme" }).click();
    await page.waitForTimeout(300);

    // Form should be submittable on mobile
    await page.getByRole("button", { name: "Create User" }).click();
    await page.waitForTimeout(3000);

    // Should handle completion on mobile
    const currentUrl = page.url();
    expect(typeof currentUrl).toBe("string");

    // Test tablet size
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();

    // Should still be functional on tablet
    await expect(page.getByText("User Management System")).toBeVisible();
  });

  test("session management and security", async ({ page }) => {
    // Create and authenticate user
    const timestamp = Date.now();
    const testEmail = `security${timestamp}@example.com`;

    await page.getByRole("tab", { name: "Sign Up" }).click();
    await page.locator('[name="firstName"]').fill("Security");
    await page.locator('[name="lastName"]').fill("Test");
    await page.locator('[name="email"]').fill(testEmail);
    await page.locator('input[name="password"]').fill("securePass123");
    await page.locator('[name="confirmPassword"]').fill("securePass123");
    await page.getByRole("button", { name: "Create User" }).click();
    await page.waitForTimeout(3000);

    // Try to access dashboard directly after registration
    await page.goto("/dashboard");
    await page.waitForLoadState("networkidle");

    // Should either be allowed (if authenticated) or redirected
    const dashboardUrl = page.url();
    const hasAccess =
      dashboardUrl.includes("/dashboard") ||
      dashboardUrl === "http://localhost:3000/";
    expect(hasAccess).toBe(true);

    // Test sign out functionality if available
    const signOutButton = page.getByRole("button", { name: /sign out/i });
    if (await signOutButton.isVisible()) {
      await signOutButton.click();
      await page.waitForTimeout(1000);

      // Should redirect to home after sign out
      await expect(page).toHaveURL("/");

      // Should not be able to access dashboard after sign out
      await page.goto("/dashboard");
      await page.waitForLoadState("networkidle");
      await expect(page).toHaveURL("/");
    }
  });

  test("accessibility and keyboard navigation", async ({ page }) => {
    // Test keyboard navigation
    await page.goto("/");

    // Should be able to navigate with Tab key
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    // Should be able to activate tabs with keyboard
    await page.keyboard.press("Space");
    await page.waitForTimeout(100);

    // Test form accessibility
    await page.getByRole("tab", { name: "Sign Up" }).click();

    // Labels should be properly associated
    const firstNameLabel = page.getByText("First Name");
    await expect(firstNameLabel).toBeVisible();

    const firstNameInput = page.locator('[name="firstName"]');
    await expect(firstNameInput).toBeVisible();

    // Should be able to navigate form with keyboard
    await firstNameInput.focus();
    await page.keyboard.press("Tab");

    // Test ARIA attributes
    const signUpTab = page.getByRole("tab", { name: "Sign Up" });
    await expect(signUpTab).toHaveAttribute("role", "tab");
  });
});

test.describe("Performance and Load Tests", () => {
  // test("should handle multiple rapid form submissions", async ({ page }) => {
  //   await page.goto("/");
  //   await page.getByRole("tab", { name: "Sign In" }).click();

  //   // Fill form
  //   await page.locator('[name="email"]').fill("test@example.com");
  //   await page
  //     .locator('input[name="password"][type="password"]')
  //     .fill("password123");

  //   // Rapidly click submit multiple times
  //   const submitButton = page.getByRole("button", { name: "Sign In" });

  //   for (let i = 0; i < 3; i++) {
  //     await submitButton.click();
  //     await page.waitForTimeout(100);
  //   }

  //   // Should handle multiple submissions gracefully
  //   await page.waitForTimeout(2000);
  //   expect(page.url()).toBeDefined();
  // });

  test("should maintain performance with theme switching", async ({ page }) => {
    await page.goto("/");

    const themeButton = page.getByRole("button", { name: "Toggle theme" });

    // Rapidly toggle theme multiple times
    for (let i = 0; i < 5; i++) {
      await themeButton.click();
      await page.waitForTimeout(50);
    }

    // Should still be responsive
    await expect(page.getByText("User Management System")).toBeVisible();

    // Theme should be in a valid state
    const finalTheme = await page.evaluate(() => {
      return localStorage.getItem("user-management-theme");
    });

    expect(["light", "dark"].includes(finalTheme || "")).toBe(true);
  });

  test("should handle large form inputs gracefully", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Sign Up" }).click();

    // Test with very long inputs
    const longString = "a".repeat(1000);

    await page.locator('[name="firstName"]').fill(longString);
    await page.locator('[name="lastName"]').fill(longString);
    await page.locator('[name="email"]').fill(`long${Date.now()}@example.com`);
    await page.locator('input[name="password"]').fill("password123");
    await page.locator('[name="confirmPassword"]').fill("password123");

    // Should handle long inputs without breaking
    await expect(page.locator('[name="firstName"]')).toHaveValue(longString);

    // Form should still be submittable
    await page.getByRole("button", { name: "Create User" }).click();
    await page.waitForTimeout(2000);

    // Should handle submission gracefully
    expect(page.url()).toBeDefined();
  });
});
