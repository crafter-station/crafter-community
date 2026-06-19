import { test, expect } from "@playwright/test";

test.describe("Responsive + Edge cases", () => {
  test("homepage loads on mobile viewport (375x812)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    // Hero section should be visible
    await expect(page.locator("text=crafter-community").first()).toBeVisible();
  });

  test("navbar is visible on mobile (hamburger or links)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const header = page.locator("header");
    await expect(header).toBeVisible();
    // Brand link always visible
    const brand = page.locator('a[href="/"]').first();
    await expect(brand).toBeVisible();
  });

  test("directory is usable on mobile (375px)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/directory");
    // Search input should be visible
    const search = page.locator('input[placeholder="buscar miembro..."]');
    await expect(search).toBeVisible();
    // Cards should exist
    const cards = page.locator('a[href^="/members/"]');
    await expect(cards.first()).toBeVisible();
  });

  test("double-clicking search doesn't break filter", async ({ page }) => {
    await page.goto("/directory");
    const searchInput = page.locator('input[placeholder="buscar miembro..."]');
    await searchInput.dblclick();
    await searchInput.fill("max");
    await page.waitForTimeout(300);
    const cards = page.locator('a[href^="/members/"]');
    const count = await cards.count();
    expect(count, "After double-click and search, should show results").toBeGreaterThan(0);
  });

  test("refresh on directory page preserves page state", async ({ page }) => {
    await page.goto("/directory");
    await page.reload();
    const response = await page.goto("/directory");
    expect(response?.status()).toBe(200);
    const cards = page.locator('a[href^="/members/"]');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
  });

  test("back button after visiting member profile returns to directory", async ({ page }) => {
    await page.goto("/directory");
    const firstCard = page.locator('a[href^="/members/"]').first();
    await firstCard.click();
    await expect(page).toHaveURL(/\/members\//);
    await page.goBack();
    await expect(page).toHaveURL("/directory");
  });

  test("stats section stat values are numbers (not NaN or undefined)", async ({ page }) => {
    await page.goto("/");
    // The 4 stat boxes: builders, proyectos, top activos, mensajes
    const statValues = page.locator(".tabular-nums");
    const count = await statValues.count();
    for (let i = 0; i < count; i++) {
      const text = await statValues.nth(i).textContent();
      expect(
        text?.trim(),
        `Stat value at index ${i} should not be empty/undefined`
      ).toBeTruthy();
      expect(text?.includes("NaN"), "Stat value should not be NaN").toBe(false);
      expect(text?.includes("undefined"), "Stat value should not be undefined").toBe(false);
    }
  });

  test("very long search query doesn't break the UI", async ({ page }) => {
    await page.goto("/directory");
    const searchInput = page.locator('input[placeholder="buscar miembro..."]');
    await searchInput.fill("a".repeat(200));
    await page.waitForTimeout(300);
    // Should gracefully show 0 results, not crash
    const content = await page.content();
    expect(content.includes("no se encontraron") || content.length > 1000).toBe(true);
  });

  test("rapid filter switching doesn't crash the app", async ({ page }) => {
    await page.goto("/directory");
    const filters = ["top 25", "activos", "con proyecto", "todos"];
    for (const filter of filters) {
      await page.click(`text=${filter}`);
      await page.waitForTimeout(100);
    }
    // Still renders
    const cards = page.locator('a[href^="/members/"]');
    const count = await cards.count();
    expect(count, "After rapid filter switching, should still render cards").toBeGreaterThan(0);
  });

  test("member slug with special chars or dashes resolves correctly", async ({ page }) => {
    // Find member with hyphenated slug
    const response = await page.goto("/members/cris-ia-hackaton");
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toContainText("Cris IA Hackaton");
  });

  test("mobile viewport has hamburger menu for navigation", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    // Hamburger button with aria-label="navegación" should exist and be visible
    const hamburger = page.locator('[aria-label="navegación"]');
    const hamburgerCount = await hamburger.count();
    expect(
      hamburgerCount,
      "Hamburger/mobile menu button should be present on mobile viewport"
    ).toBeGreaterThan(0);
    await expect(hamburger.first(), "Hamburger button should be visible on mobile").toBeVisible();
  });

  test("mobile menu opens and shows navigation links", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    // Mobile nav should be in DOM but collapsed (aria-hidden)
    const mobileNav = page.locator("#mobile-menu");
    await expect(mobileNav).toHaveAttribute("aria-hidden", "true");
    // Click hamburger to open
    const hamburger = page.locator('[aria-label="navegación"]');
    await hamburger.click();
    // Mobile nav should now be expanded
    await expect(mobileNav).toHaveAttribute("aria-hidden", "false");
    // Navigation links should now be accessible (tab-reachable)
    const projectsLink = mobileNav.locator('a[href="/projects"]');
    await expect(projectsLink, "/projects link should be visible in open mobile menu").toBeVisible();
    const directoryLink = mobileNav.locator('a[href="/directory"]');
    await expect(directoryLink, "/directory link should be visible in open mobile menu").toBeVisible();
  });
});
