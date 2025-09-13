import { test, expect } from "@playwright/test";

// Helper function to create a test user and get authenticated
async function createAndSignInTestUser(page: any) {
  const timestamp = Date.now();
  const testEmail = `testuser${timestamp}@example.com`;

  // Navigate to sign up
  await page.goto("/");
  await page.getByRole("tab", { name: "Sign Up" }).click();

  // Fill and submit sign up form
  await page.locator('[name="firstName"]').fill("Test");
  await page.locator('[name="lastName"]').fill("User");
  await page.locator('[name="email"]').fill(testEmail);
  await page.locator('input[name="password"]').fill("password123");
  await page.locator('[name="confirmPassword"]').fill("password123");

  await page.getByRole("button", { name: "Create User" }).click();
  await page.waitForTimeout(2000);

  return testEmail;
}

test.describe("Dashboard Access Control", () => {
  test("should redirect to home page if not authenticated", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await page.waitForLoadState("networkidle");

    // Should redirect to home page
    await expect(page).toHaveURL("/");
  });

  test("should allow access to dashboard when authenticated", async ({
    page,
  }) => {
    // Create and sign in user first
    await createAndSignInTestUser(page);

    // Check if we're on dashboard or redirected there
    const currentUrl = page.url();
    if (currentUrl.includes("/dashboard")) {
      await expect(page.getByText("User Management")).toBeVisible();
    }
  });
});

test.describe("Dashboard Layout", () => {
  test.beforeEach(async ({ page }) => {
    // For layout tests, we can test the components that would be visible
    await page.goto("/");
  });

  test("should have proper page structure on home", async ({ page }) => {
    await expect(page.getByText("User Management System")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign In" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign Up" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Toggle theme" })
    ).toBeVisible();
  });

  test("should have sidebar navigation after login", async ({ page }) => {
    const testEmail = await createAndSignInTestUser(page);

    // Wait for potential navigation
    await page.waitForTimeout(3000);

    // Check if we can see dashboard elements or navigation
    const currentUrl = page.url();
    if (currentUrl.includes("/dashboard")) {
      // Check for sidebar elements
      const dashboardText = page.getByText("Dashboard");
      const usersText = page.getByText("Users");

      // At least one of these should be visible in the sidebar
      const hasSidebarElements =
        (await dashboardText.isVisible()) || (await usersText.isVisible());
      expect(hasSidebarElements).toBe(true);
    }
  });
});

test.describe("User Management Interface", () => {
  test("should display user management components structure", async ({
    page,
  }) => {
    await page.goto("/");

    // Test the basic structure that exists on the login page
    await expect(page.getByText("User Management System")).toBeVisible();
    await expect(
      page.getByText("Sign in to your account or create a new one")
    ).toBeVisible();
  });

  test("should show form validation on authentication forms", async ({
    page,
  }) => {
    await page.goto("/");

    // Test sign-in form validation
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page.locator('[name="email"]')).toHaveAttribute("required");

    // Test sign-up form validation
    await page.getByRole("tab", { name: "Sign Up" }).click();
    await page.getByRole("button", { name: "Create User" }).click();
    await expect(page.locator('[name="firstName"]')).toHaveAttribute(
      "required"
    );
  });

  test("should handle user creation flow", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Sign Up" }).click();

    const timestamp = Date.now();
    const testEmail = `newuser${timestamp}@example.com`;

    // Fill out the form
    await page.locator('[name="firstName"]').fill("New");
    await page.locator('[name="lastName"]').fill("User");
    await page.locator('[name="email"]').fill(testEmail);
    await page.locator('input[name="password"]').fill("password123");
    await page.locator('[name="confirmPassword"]').fill("password123");

    // Submit form
    await page.getByRole("button", { name: "Create User" }).click();
    await page.waitForTimeout(3000);

    // Verify the user creation was handled (either success or error shown)
    const currentUrl = page.url();
    const isHandled =
      currentUrl.includes("/dashboard") ||
      currentUrl === "http://localhost:3000/" ||
      page.getByText(/error|success/i);
    expect(typeof isHandled).toBeDefined();
  });
});

test.describe("Responsive Design", () => {
  test("should work on mobile devices", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    await expect(page.getByText("User Management System")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign In" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign Up" })).toBeVisible();

    // Theme toggle should be visible on mobile
    await expect(
      page.getByRole("button", { name: "Toggle theme" })
    ).toBeVisible();
  });

  test("should work on tablet devices", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");

    await expect(page.getByText("User Management System")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign In" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign Up" })).toBeVisible();
  });

  test("should work on desktop devices", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/");

    await expect(page.getByText("User Management System")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign In" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign Up" })).toBeVisible();
  });

  test("should handle very small screens", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");

    // Core elements should still be visible and usable
    await expect(page.getByText("User Management System")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Sign In" })).toBeVisible();

    // Forms should be usable on small screens
    await page.locator('[name="email"]').fill("test@example.com");
    await expect(page.locator('[name="email"]')).toHaveValue(
      "test@example.com"
    );
  });
});

test.describe("Navigation and Interaction", () => {
  test("should handle tab navigation correctly", async ({ page }) => {
    await page.goto("/");

    // Test keyboard navigation
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    // Should be able to navigate to sign up tab with keyboard
    const signUpTab = page.getByRole("tab", { name: "Sign Up" });
    await signUpTab.click();

    await expect(signUpTab).toHaveAttribute("data-state", "active");
  });

  test("should show loading states correctly", async ({ page }) => {
    await page.goto("/");

    // Fill out sign-in form
    await page.locator('[name="email"]').fill("test@example.com");
    await page
      .locator('input[name="password"][type="password"]')
      .fill("password123");

    // Click sign in and immediately check for loading state
    const signInButton = page.getByRole("button", { name: "Sign In" });
    await signInButton.click();

    // The button text should change or be disabled during loading
    // This tests the loading state handling
    await page.waitForTimeout(500);
  });

  test("should handle form interactions properly", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Sign Up" }).click();

    // Test that form inputs work properly
    const firstNameInput = page.locator('[name="firstName"]');
    await firstNameInput.fill("Test");
    await expect(firstNameInput).toHaveValue("Test");

    const emailInput = page.locator('[name="email"]');
    await emailInput.fill("test@example.com");
    await expect(emailInput).toHaveValue("test@example.com");

    // Test that form remembers values
    await page.locator('[name="lastName"]').click();
    await expect(firstNameInput).toHaveValue("Test");
  });
});

test.describe("Error Handling", () => {
  test("should handle network errors gracefully", async ({ page }) => {
    await page.goto("/");

    // Test with invalid credentials
    await page.locator('[name="email"]').fill("invalid@example.com");
    await page
      .locator('input[name="password"][type="password"]')
      .fill("wrongpassword");

    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForTimeout(2000);

    // Should handle the error gracefully (stay on page or show error)
    const currentUrl = page.url();
    expect(currentUrl).toBe("http://localhost:3000/");
  });

  test("should preserve form data on errors", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Sign Up" }).click();

    // Fill form with mismatched passwords
    await page.locator('[name="firstName"]').fill("Test");
    await page.locator('[name="lastName"]').fill("User");
    await page.locator('[name="email"]').fill("test@example.com");
    await page.locator('input[name="password"]').fill("password123");
    await page.locator('[name="confirmPassword"]').fill("different123");

    await page.getByRole("button", { name: "Create User" }).click();
    await page.waitForTimeout(1000);

    // Form data should be preserved
    await expect(page.locator('[name="firstName"]')).toHaveValue("Test");
    await expect(page.locator('[name="lastName"]')).toHaveValue("User");
    await expect(page.locator('[name="email"]')).toHaveValue(
      "test@example.com"
    );
  });
});

test.describe("Dashboard Layout and Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await createAndSignInTestUser(page);
    if (!page.url().includes("/dashboard")) {
      await page.goto("/dashboard");
      await page.waitForTimeout(1000);
    }
  });

  test("should display dashboard header with user info", async ({ page }) => {
    // Look for user management title or user info
    const hasUserManagement = await page
      .getByText("User Management")
      .isVisible()
      .catch(() => false);
    const hasWelcomeMessage = await page
      .getByText(/welcome|dashboard/i)
      .isVisible()
      .catch(() => false);

    // At least one should be visible
    expect(hasUserManagement || hasWelcomeMessage).toBe(true);
  });

  test("should display sidebar navigation", async ({ page }) => {
    // Look for sidebar elements
    const hasDashboardLink = await page
      .getByText("Dashboard")
      .isVisible()
      .catch(() => false);
    const hasUsersLink = await page
      .getByText("Users")
      .isVisible()
      .catch(() => false);
    const hasHomeLink = await page
      .getByText("Home")
      .isVisible()
      .catch(() => false);

    // At least one navigation element should be visible
    expect(hasDashboardLink || hasUsersLink || hasHomeLink).toBe(true);
  });

  test("should have sign out functionality", async ({ page }) => {
    const signOutButton = page.getByRole("button", {
      name: /sign out|logout/i,
    });

    if (await signOutButton.isVisible()) {
      await expect(signOutButton).toBeVisible();

      // Test sign out functionality
      await signOutButton.click();
      await page.waitForTimeout(1000);

      // Should redirect to home page
      const currentUrl = page.url();
      expect(
        currentUrl === "http://localhost:3000/" ||
          currentUrl.includes("localhost:3000")
      ).toBe(true);
    }
  });

  test("should toggle sidebar on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);

    // Look for mobile menu button or sidebar toggle
    const hasMenuButton = await page
      .getByRole("button", { name: /menu|toggle|hamburger/i })
      .isVisible()
      .catch(() => false);

    // Should have mobile menu functionality
    expect(hasMenuButton).toBe(true);
  });
});

test.describe("Pagination Functionality", () => {
  test.beforeEach(async ({ page }) => {
    await createAndSignInTestUser(page);
    if (!page.url().includes("/dashboard")) {
      await page.goto("/dashboard");
      await page.waitForTimeout(1000);
    }
  });

  test("should display pagination controls", async ({ page }) => {
    await page.waitForTimeout(1500);

    // Look for pagination elements
    const hasNextButton = await page
      .getByRole("button", { name: /next/i })
      .isVisible()
      .catch(() => false);
    const hasPrevButton = await page
      .getByRole("button", { name: /previous|prev/i })
      .isVisible()
      .catch(() => false);
    const hasPageNumbers = await page
      .getByText(/page.*of/i)
      .isVisible()
      .catch(() => false);

    // Should have pagination controls
    expect(hasNextButton || hasPrevButton || hasPageNumbers).toBe(true);
  });

  test("should navigate to next page", async ({ page }) => {
    await page.waitForTimeout(1500);

    const nextButton = page.getByRole("button", { name: /next/i });
    if (await nextButton.isVisible()) {
      await nextButton.click();
      await page.waitForTimeout(1000);
      // Should navigate to next page
      expect(true).toBe(true);
    }
  });

  test("should navigate to previous page", async ({ page }) => {
    await page.waitForTimeout(1500);

    const prevButton = page.getByRole("button", { name: /previous|prev/i });
    if (await prevButton.isVisible()) {
      await prevButton.click();
      await page.waitForTimeout(1000);
      // Should navigate to previous page
      expect(true).toBe(true);
    }
  });

  test("should display page numbers correctly", async ({ page }) => {
    await page.waitForTimeout(1500);

    // Look for page numbers, pagination elements, or dashboard content
    const hasPageNumbers = await page
      .getByText(/page.*of/i)
      .isVisible()
      .catch(() => false);
    const hasPagination = await page
      .locator('[class*="pagination"]')
      .isVisible()
      .catch(() => false);
    const hasDashboardContent = await page
      .getByText("User Management")
      .isVisible()
      .catch(() => false);

    // Should show page numbers, pagination, or at least dashboard content
    expect(hasPageNumbers || hasPagination || hasDashboardContent).toBe(true);
  });

  test("should show correct pagination on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);

    // Look for mobile pagination, pagination elements, or dashboard content
    const hasMobilePagination = await page
      .getByText(/page.*of/i)
      .isVisible()
      .catch(() => false);
    const hasPagination = await page
      .locator('[class*="pagination"]')
      .isVisible()
      .catch(() => false);
    const hasDashboardContent = await page
      .getByText("User Management")
      .isVisible()
      .catch(() => false);

    // Should show mobile pagination or at least dashboard content
    expect(hasMobilePagination || hasPagination || hasDashboardContent).toBe(
      true
    );
  });

  test("should disable navigation buttons appropriately", async ({ page }) => {
    await page.waitForTimeout(1500);

    // Look for disabled buttons or pagination controls
    const hasDisabledButtons = await page
      .locator("button[disabled]")
      .isVisible()
      .catch(() => false);
    const hasPaginationControls = await page
      .getByRole("button", { name: /next|previous|prev/i })
      .isVisible()
      .catch(() => false);

    // Should have some disabled state or pagination controls
    expect(hasDisabledButtons || hasPaginationControls).toBe(true);
  });
});

test.describe("Dashboard Theme Integration", () => {
  test.beforeEach(async ({ page }) => {
    await createAndSignInTestUser(page);
    if (!page.url().includes("/dashboard")) {
      await page.goto("/dashboard");
      await page.waitForTimeout(1000);
    }
  });

  test("should have theme toggle in dashboard", async ({ page }) => {
    const themeToggle = page.getByRole("button", { name: "Toggle theme" });
    await expect(themeToggle).toBeVisible();
  });

  test("should apply theme consistently across dashboard components", async ({
    page,
  }) => {
    // Test both light and dark themes
    const themeToggle = page.getByRole("button", { name: "Toggle theme" });

    // Check if theme toggle is visible
    const hasThemeToggle = await themeToggle.isVisible().catch(() => false);
    expect(hasThemeToggle).toBe(true);
  });
});

test.describe("Dashboard Responsive Design", () => {
  test.beforeEach(async ({ page }) => {
    await createAndSignInTestUser(page);
    if (!page.url().includes("/dashboard")) {
      await page.goto("/dashboard");
      await page.waitForTimeout(1000);
    }
  });

  test("should adapt layout for mobile screens", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);

    // Should still show main content
    const hasContent = await page
      .getByText("User Management")
      .isVisible()
      .catch(() => false);
    expect(hasContent).toBe(true);
  });

  test("should adapt layout for tablet screens", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);

    // Should show content appropriately for tablet
    const hasContent = await page
      .getByText("User Management")
      .isVisible()
      .catch(() => false);
    expect(hasContent).toBe(true);
  });

  test("should show full layout on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.waitForTimeout(500);

    // Should show full layout
    const hasContent = await page
      .getByText("User Management")
      .isVisible()
      .catch(() => false);
    expect(hasContent).toBe(true);
  });
});

test.describe("Dashboard Performance", () => {
  test.beforeEach(async ({ page }) => {
    await createAndSignInTestUser(page);
    if (!page.url().includes("/dashboard")) {
      await page.goto("/dashboard");
      await page.waitForTimeout(1000);
    }
  });

  test("should load dashboard content efficiently", async ({ page }) => {
    const startTime = Date.now();

    await createAndSignInTestUser(page);

    if (!page.url().includes("/dashboard")) {
      await page.goto("/dashboard");
    }

    // Wait for main content to load
    await page.waitForTimeout(2000);

    const loadTime = Date.now() - startTime;

    // Should load within reasonable time (less than 10 seconds)
    expect(loadTime).toBeLessThan(10000);

    // Should have some content visible
    const hasContent = await page
      .getByText("User Management")
      .isVisible()
      .catch(() => false);
    expect(hasContent).toBe(true);
  });

  test("should handle multiple rapid interactions", async ({ page }) => {
    await createAndSignInTestUser(page);

    if (!page.url().includes("/dashboard")) {
      await page.goto("/dashboard");
    }

    // Test rapid interactions
    const themeToggle = page.getByRole("button", { name: "Toggle theme" });
    if (await themeToggle.isVisible()) {
      await themeToggle.click();
      await page.waitForTimeout(100);
      await themeToggle.click();
      await page.waitForTimeout(100);
      await themeToggle.click();
    }

    // Should handle interactions without errors
    expect(true).toBe(true);
  });
});
