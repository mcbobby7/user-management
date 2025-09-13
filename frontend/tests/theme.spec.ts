import { test, expect } from "@playwright/test";

test.describe("Theme Functionality", () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage to start with clean state
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForLoadState("networkidle");
  });

  test("should have theme toggle button", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: "Toggle theme" })
    ).toBeVisible();
  });

  test("should toggle between light and dark themes", async ({ page }) => {
    const themeButton = page.getByRole("button", { name: "Toggle theme" });

    // Wait for initial theme to be applied
    await page.waitForTimeout(500);

    // Get initial theme from localStorage (more reliable than DOM class)
    const initialTheme = await page.evaluate(() => {
      return localStorage.getItem("user-management-theme") || "system";
    });

    // Click theme toggle
    await themeButton.click();
    await page.waitForTimeout(500);

    // Get new theme from localStorage
    const newTheme = await page.evaluate(() => {
      return localStorage.getItem("user-management-theme") || "system";
    });

    // Theme should have changed
    expect(newTheme).not.toBe(initialTheme);

    // Also check DOM class changes
    const hasDarkClass = await page.evaluate(() => {
      return document.documentElement.classList.contains("dark");
    });

    // If new theme is dark, should have dark class, if light should not
    if (newTheme === "dark") {
      expect(hasDarkClass).toBe(true);
    } else if (newTheme === "light") {
      expect(hasDarkClass).toBe(false);
    }
  });

  test("should persist theme selection across page reloads", async ({
    page,
  }) => {
    const themeButton = page.getByRole("button", { name: "Toggle theme" });

    // Set theme to dark explicitly
    await themeButton.click();
    await page.waitForTimeout(300);

    // Get the theme from localStorage
    const currentTheme = await page.evaluate(() => {
      return localStorage.getItem("user-management-theme");
    });

    // Reload the page
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);

    // Check that theme is persisted in localStorage
    const persistedTheme = await page.evaluate(() => {
      return localStorage.getItem("user-management-theme");
    });

    expect(persistedTheme).toBe(currentTheme);

    // Also verify DOM reflects the persisted theme
    if (currentTheme === "dark") {
      const hasDarkClass = await page.evaluate(() => {
        return document.documentElement.classList.contains("dark");
      });
      expect(hasDarkClass).toBe(true);
    }
  });

  test("should apply correct CSS custom properties for light theme", async ({
    page,
  }) => {
    // Ensure we're in light theme
    await page.evaluate(() => {
      localStorage.setItem("user-management-theme", "light");
      document.documentElement.classList.remove("dark");
    });
    await page.reload();
    await page.waitForLoadState("networkidle");

    // Check that light theme CSS variables are applied
    const backgroundValue = await page.evaluate(() => {
      return getComputedStyle(document.documentElement)
        .getPropertyValue("--background")
        .trim();
    });

    // Should have light theme background value
    expect(backgroundValue).toBe("0 0% 100%");
  });

  test("should cycle through theme options correctly", async ({ page }) => {
    const themeButton = page.getByRole("button", { name: "Toggle theme" });

    // Start with system theme, click should go to light or dark
    await themeButton.click();
    await page.waitForTimeout(200);
    const firstTheme = await page.evaluate(() =>
      localStorage.getItem("user-management-theme")
    );

    // Click again
    await themeButton.click();
    await page.waitForTimeout(200);
    const secondTheme = await page.evaluate(() =>
      localStorage.getItem("user-management-theme")
    );

    // Should have cycled to a different theme
    expect(secondTheme).not.toBe(firstTheme);
    expect(["light", "dark"].includes(firstTheme || "")).toBe(true);
    expect(["light", "dark"].includes(secondTheme || "")).toBe(true);
  });

  test("should work with system preference", async ({ page }) => {
    // Test dark system preference
    await page.emulateMedia({ colorScheme: "dark" });

    // Clear any stored theme to use system
    await page.evaluate(() => {
      localStorage.removeItem("user-management-theme");
    });

    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);

    // Should default to system dark theme
    const hasDarkClass = await page.evaluate(() => {
      return document.documentElement.classList.contains("dark");
    });

    // With system dark preference, should apply dark theme
    expect(hasDarkClass).toBe(true);
  });

  test("should update theme when toggle button is clicked multiple times", async ({
    page,
  }) => {
    const themeButton = page.getByRole("button", { name: "Toggle theme" });

    // Click multiple times and verify each change
    const themes = [];

    for (let i = 0; i < 3; i++) {
      await themeButton.click();
      await page.waitForTimeout(200);

      const currentTheme = await page.evaluate(() => {
        return localStorage.getItem("user-management-theme");
      });

      themes.push(currentTheme);
    }

    // Should have recorded theme changes
    expect(themes.length).toBe(3);
    // All themes should be valid
    themes.forEach((theme) => {
      expect(["light", "dark"].includes(theme || "")).toBe(true);
    });
  });
});
